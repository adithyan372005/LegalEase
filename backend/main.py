from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.connection import engine, Base
from routers import auth, admin, lawyers, clients
import uvicorn

# Import ML models to initialize them
from ml.predictor import load_models

# Create all tables
Base.metadata.create_all(bind=engine)

# Load ML models on startup
load_models()

app = FastAPI(title="LegalEase API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=False,  # Cannot be True when allow_origins is ["*"]
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(lawyers.router, prefix="/api/lawyers", tags=["Lawyers"])
app.include_router(clients.router, prefix="/api/clients", tags=["Clients"])

@app.get("/")
async def root():
    return {"message": "LegalEase API is running"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)