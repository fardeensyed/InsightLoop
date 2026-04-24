# =============================================================
# main.py
# =============================================================
# PURPOSE: Entry point of the FastAPI application
#
# KEY CONCEPTS:
#
# WHAT IS CORS?
# CORS = Cross-Origin Resource Sharing.
# By default, browsers block JavaScript from talking to a different
# domain/port than the page it loaded from (security feature).
# Your React frontend runs on http://localhost:5173
# Your FastAPI backend runs on http://localhost:8000
# Different ports = different "origin" = CORS would block requests.
# CORSMiddleware tells the browser "yes, I trust requests from
# http://localhost:5173, let them through."
# In production, replace localhost with your actual domain.
#
# LIFESPAN:
# The lifespan function runs code at startup and shutdown.
# We use it to create all database tables automatically on start.
# create_all() checks if tables exist and creates any that don't.
# It does NOT drop and recreate — so existing data is safe.
#
# @app.get("/") — Health Check:
# A simple endpoint that returns "ok" to confirm the server is running.
# Useful for deployment platforms to know the app is alive.
# =============================================================

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.database import engine, Base
from routes.products import router as products_router
from routes.feedback import router as feedback_router

# Import all models so SQLAlchemy knows about them before create_all()
# If you don't import them, create_all() won't create those tables
from models import models  # noqa: F401

# Import routers
from routes.auth import router as auth_router
from routes.insights import router as insights_router


# ── Lifespan: runs at startup and shutdown ──
@asynccontextmanager
async def lifespan(app: FastAPI):
    # STARTUP: Create all database tables
    print("🚀 Starting up — creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables ready")
    yield
    # SHUTDOWN: Clean up resources (nothing needed here for now)
    print("🛑 Shutting down...")


# ── Create FastAPI app ──
app = FastAPI(
    title="Feedback Analysis API",
    description="B2B Customer Feedback Analysis Platform",
    version="1.0.0",
    lifespan=lifespan
)


# ── CORS Middleware ──
# This MUST be added before any routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server (React default)
        "http://localhost:3000",   # CRA dev server (alternative)
    ],
    allow_credentials=True,        # Allow cookies/auth headers
    allow_methods=["*"],           # Allow GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],           # Allow all headers including Authorization
)


# ── Register Routers ──
# prefix="/api/v1" means all routes become /api/v1/auth/login etc.
# Versioning (/v1) is good practice — lets you ship /v2 later without breaking clients
app.include_router(auth_router)
app.include_router(products_router)
app.include_router(feedback_router)
app.include_router(insights_router)


# ── Health Check ──
@app.get("/")
def health_check():
    """Simple endpoint to verify the server is running"""
    return {
        "status": "ok",
        "message": "Feedback Analysis API is running",
        "docs": "/docs"    # FastAPI auto-generates Swagger docs here
    }
