from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .database import Base, engine
from . import models  # noqa: F401
from .routers import auth, analyze, history

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name, version="0.1.0")

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(analyze.router)
app.include_router(history.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "app": settings.app_name}

@app.get("/")
def root():
    return {
        "message": "ResumeFit API is running",
        "docs": "/docs",
        "health": "/api/health",
    }
