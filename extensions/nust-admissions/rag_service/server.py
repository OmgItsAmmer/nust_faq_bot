# rag_service/server.py
from fastapi import FastAPI
from pydantic import BaseModel
from tools.admissions_rag import query_admissions

app = FastAPI()

class Question(BaseModel):
    question: str

@app.post("/ask")
def ask(body: Question):
    return query_admissions(body.question)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8765)