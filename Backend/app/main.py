
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Pathogen Intelligence Simulator",
    description="Predictive pathogen escape, host-entry and in-body tropism simulator",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Pathogen Intelligence Simulator API",
        "status": "running"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}
