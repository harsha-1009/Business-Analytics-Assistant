import requests

# Upload first
with open("../data/sales.csv", "rb") as f:
    res = requests.post("http://localhost:8000/upload", files={"file": ("sales.csv", f, "text/csv")})
    
data = res.json()
print("Upload:", data)

session_id = data["session_id"]

query_res = requests.post("http://localhost:8000/query", data={
    "session_id": session_id,
    "question": "Top 5 products by profit"
})

print("Query:", query_res.json())
