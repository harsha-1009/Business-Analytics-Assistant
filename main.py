from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import duckdb
import requests
import chromadb
import io
import re
import uuid

app = FastAPI(title="GenAI Analytics API", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory session storage
sessions = {}        # session_id -> {"df": df, "table_name": str, "filename": str}
pdf_sessions = {}    # session_id -> {"collection": ..., "model": ..., "filename": str}
query_stats = {"total_queries": 0, "files_analyzed": 0, "insights_generated": 0}

# Single persistent DuckDB connection
conn = duckdb.connect(":memory:")

# ---------- Helpers ----------

def safe_table_name(session_id: str) -> str:
    """Convert UUID to a short safe DuckDB identifier (e.g. data_A1B2C3D4)."""
    return "data_" + session_id.replace("-", "")[:8]


def call_ollama(prompt: str) -> str:
    try:
        r = requests.post(
            "http://localhost:11434/api/generate",
            json={"model": "phi3:mini", "prompt": prompt, "stream": False},
            timeout=120,
        )
        return r.json().get("response", "")
    except Exception as e:
        return f"LLM_ERROR:{e}"


def extract_sql(raw: str, table_name: str) -> str:
    """Strip markdown fences, extra text; keep only the first SQL statement."""
    # Remove code fences
    sql = re.sub(r"```sql", "", raw, flags=re.IGNORECASE)
    sql = re.sub(r"```", "", sql)
    # Keep only up to the first semicolon if present
    if ";" in sql:
        sql = sql[: sql.index(";") + 1]
    sql = sql.strip()
    # Drop anything after LIMIT clause trailing text (LLM explanations)
    sql = re.sub(r"(LIMIT\s+\d+).*", r"\1", sql, flags=re.IGNORECASE | re.DOTALL)
    # Fix common LLM mistake: TOP N → LIMIT N
    sql = re.sub(r'\bTOP\s+(\d+)\b', r'LIMIT \1', sql, flags=re.IGNORECASE)
    # Ensure LIMIT exists
    if not re.search(r'\bLIMIT\b', sql, re.IGNORECASE):
        sql = sql.rstrip(";") + " LIMIT 20"
        
    # Extremely aggressive table name replacing: 
    # Any word after FROM that isn't a parenthesis is replaced with the correct table
    sql = re.sub(r'(?i)(\bFROM\s+)["\'`]?([a-zA-Z0-9_-]+)["\'`]?', r'\1' + table_name, sql)
    sql = re.sub(r'(?i)(\bJOIN\s+)["\'`]?([a-zA-Z0-9_-]+)["\'`]?', r'\1' + table_name, sql)
    
    return sql.strip()


# ---------- Endpoints ----------

@app.get("/health")
def health():
    return {"status": "ok", "stats": query_stats}


@app.get("/stats")
def stats():
    return query_stats


@app.post("/upload")
def upload_dataset(file: UploadFile = File(...)):
    content = file.file.read()
    fname = file.filename or "upload"

    try:
        if fname.lower().endswith(".csv"):
            df = pd.read_csv(io.BytesIO(content))
        elif fname.lower().endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type. Use CSV or Excel.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read file: {e}")

    # Clean & coerce types
    df = df.replace(",", "", regex=True)
    for col in df.columns:
        df[col] = pd.to_numeric(df[col], errors="ignore")

    session_id = str(uuid.uuid4())
    table_name = safe_table_name(session_id)   # no hyphens!

    # Register in DuckDB
    try:
        conn.register(table_name, df)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DuckDB registration failed: {e}")

    sessions[session_id] = {"df": df, "table_name": table_name, "filename": fname}

    # Auto insights for numeric columns
    numeric_cols = df.select_dtypes(include=["int64", "float64"]).columns.tolist()
    insights = []
    for col in numeric_cols[:6]:
        insights.append({
            "column": col,
            "mean": round(float(df[col].mean()), 2),
            "max": round(float(df[col].max()), 2),
            "min": round(float(df[col].min()), 2),
        })

    query_stats["files_analyzed"] += 1

    preview = df.head(10).fillna("").to_dict(orient="records")

    return {
        "session_id": session_id,
        "filename": fname,
        "rows": len(df),
        "columns": list(df.columns),
        "dtypes": {col: str(dt) for col, dt in df.dtypes.items()},
        "preview": preview,
        "insights": insights,
    }


@app.post("/query")
def query_dataset(
    question: str = Form(...),
    session_id: str = Form(...),
):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Please upload a file first.")

    sess = sessions[session_id]
    df: pd.DataFrame = sess["df"]
    table_name: str = sess["table_name"]
    columns = list(df.columns)

    prompt = f"""You are a perfect DuckDB SQL generator. Output ONLY a valid SELECT statement.

Rules:
- Table name is exactly: {table_name}
- Available columns: {columns}
- You MUST wrap all column names in double quotes, like "Sales Amount" or "Region" to handle spaces.
- Use LIMIT (never TOP).
- Output ONLY the SQL code, nothing else. No markdown, no explanations.

Question: {question}

SQL:"""

    raw_sql = call_ollama(prompt)
    if raw_sql.startswith("LLM_ERROR"):
        raise HTTPException(status_code=503, detail=f"AI model unavailable: {raw_sql}")

    sql = extract_sql(raw_sql, table_name)

    # Safety replacement happens inside extract_sql now

    try:
        result_df = conn.execute(sql).fetchdf()
    except Exception as e:
        # Try once more with a simpler fallback prompt
        fallback_prompt = f"""Write a DuckDB SELECT query. Table: {table_name}. Columns: {columns}. Question: {question}. Always use double quotes for column names! No explanation."""
        raw2 = call_ollama(fallback_prompt)
        sql2 = extract_sql(raw2, table_name)
        try:
            result_df = conn.execute(sql2).fetchdf()
            sql = sql2
        except Exception as e2:
            raise HTTPException(
                status_code=422,
                detail=f"SQL parsing failed.\nAttempt 1 Error: {e}\nAttempt 1 SQL: {sql}\nAttempt 2 Error: {e2}\nAttempt 2 SQL: {sql2}"
            )

    result_df = result_df.fillna(0)
    rows = result_df.to_dict(orient="records")

    # Chart data
    chart_data = None
    if len(result_df.columns) >= 2:
        x_col = result_df.columns[0]
        y_col = result_df.columns[1]
        is_time = any(k in x_col.lower() for k in ["year", "month", "date", "time"])
        chart_data = {
            "type": "line" if is_time else "bar",
            "labels": [str(v) for v in result_df[x_col].tolist()],
            "values": [float(v) if pd.notna(v) else 0 for v in result_df[y_col].tolist()],
            "x_label": x_col,
            "y_label": y_col,
        }

    query_stats["total_queries"] += 1

    insight = None
    if len(result_df.columns) >= 2 and len(result_df) > 0:
        y_col = result_df.columns[1]
        if pd.api.types.is_numeric_dtype(result_df[y_col]):
            idx = int(result_df[y_col].idxmax())
            insight = f"📌 Highest {y_col}: {result_df.iloc[idx][y_col]} for {result_df.iloc[idx][0]}"
            query_stats["insights_generated"] += 1

    return {
        "sql": sql,
        "columns": list(result_df.columns),
        "rows": rows,
        "row_count": len(rows),
        "chart_data": chart_data,
        "insight": insight,
    }


# ---------- PDF / RAG ----------

_embedding_model = None

from chromadb import Documents, EmbeddingFunction, Embeddings

class RobustOllamaEmbedding(EmbeddingFunction):
    def __init__(self):
        self.url = "http://localhost:11434/api/embeddings"
        self.model = "phi3:mini"
        
    def __call__(self, input: Documents) -> Embeddings:
        embeddings = []
        for i, doc in enumerate(input):
            print(f"Embedding chunk {i+1}/{len(input)}...")
            res = requests.post(
                self.url,
                json={"model": self.model, "prompt": doc},
                timeout=300 # Generous 5 minute timeout per chunk
            )
            res.raise_for_status()
            embeddings.append(res.json()["embedding"])
        return embeddings

def get_embedding_model():
    global _embedding_model
    if _embedding_model is None:
        _embedding_model = RobustOllamaEmbedding()
    return _embedding_model


@app.post("/upload-pdf")
def upload_pdf(file: UploadFile = File(...)):
    fname = file.filename or "document.pdf"
    if not fname.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    content = file.file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")

    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not open PDF: {e}")

    text = ""
    for page in reader.pages:
        try:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        except Exception:
            continue

    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in this PDF. Scanned/image-only PDFs are not supported."
        )

    # Chunk
    chunk_size = 500
    overlap = 50
    chunks = []
    for i in range(0, len(text), chunk_size - overlap):
        chunk = text[i : i + chunk_size].strip()
        if chunk:
            chunks.append(chunk)

    # Load embedding model
    try:
        model = get_embedding_model()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Embedding model error: {e}")

    # Build ChromaDB
    session_id = str(uuid.uuid4())
    try:
        client = chromadb.EphemeralClient()
        collection = client.create_collection(name=f"pdf_{session_id[:8]}", embedding_function=model)
        ids = [f"c{i}" for i in range(len(chunks))]
        collection.add(documents=chunks, ids=ids)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Vector store error: {e}")

    pdf_sessions[session_id] = {
        "collection": collection,
        "model": model,
        "filename": fname,
    }
    query_stats["files_analyzed"] += 1

    return {
        "session_id": session_id,
        "filename": fname,
        "pages": len(reader.pages),
        "chunks": len(chunks),
        "status": "ready",
    }


@app.post("/ask-pdf")
def ask_pdf(
    question: str = Form(...),
    session_id: str = Form(...),
):
    if session_id not in pdf_sessions:
        raise HTTPException(status_code=404, detail="PDF session not found. Please upload a PDF first.")

    sess = pdf_sessions[session_id]
    collection = sess["collection"]

    results = collection.query(query_texts=[question], n_results=3)
    context = "\n\n".join(results["documents"][0])

    prompt = f"""Answer the question using ONLY the context below. Be concise and accurate.

Context:
{context}

Question: {question}

Answer:"""

    answer = call_ollama(prompt)
    query_stats["total_queries"] += 1

    return {"answer": answer, "context_snippet": context[:300] + "..."}
