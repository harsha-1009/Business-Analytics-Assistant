from chromadb.utils.embedding_functions import OllamaEmbeddingFunction

ef = OllamaEmbeddingFunction(
    url="http://localhost:11434/api/embeddings",
    model_name="phi3:mini"
)

print("Encoding a single chunk...")
try:
    res = ef(["This is a test document to see if the embedding function block times out or succeeds."])
    print("Success! Result length:", len(res[0]))
except Exception as e:
    print("Error:", e)
