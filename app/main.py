"""
FastAPI Application - Main entry point
"""

import logging
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI

from app.config import settings
from app.routes import health

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.log_level),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    logger.info("Starting FastAPI application...")
    logger.info(f"Environment: {settings.environment}")
    yield
    logger.info("Shutting down FastAPI application...")


app = FastAPI(
    title="FastAPI Bazel Example",
    description="FastAPI server built with Bazel",
    version="1.0.0",
    lifespan=lifespan,
)


@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "FastAPI + Bazel", "version": "1.0.0"}


app.include_router(health.router, tags=["health"])


def main():
    """Run the application with uvicorn (for development)"""
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
        log_level=settings.log_level.lower(),
    )


if __name__ == "__main__":
    main()
