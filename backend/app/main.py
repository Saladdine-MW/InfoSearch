from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


from app.database.database import engine, Base


from app.api import search, export


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Contextual Intelligence Aggregator API",
    description="Enterprise-grade OSINT tracking, localization analytics, and document compilation engine.",
    version="1.0.0"
)

# Configure (CORS)
# Without this middleware, web browsers will completely block your React/Next.js 
# frontend (on port 3000) FastAPI backend (on port 8000).
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],  # Allows standard JSON tokens and custom headers
)


# To convert the endpoints to: /api/v1/search/live, /api/v1/export/pdf, etc.
app.include_router(search.router, prefix="/api/v1")
app.include_router(export.router, prefix="/api/v1")

@app.get("/", tags=["Root Engine Verification"])
def read_root():
    """
    Simple smoke-test route to confirm your backend server instance is up and healthy.
    """
    return {
        "status": "online",
        "service": "Contextual Intelligence Aggregator Core Engine"
    }