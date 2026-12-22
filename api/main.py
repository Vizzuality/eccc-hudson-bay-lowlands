"""FastAPI application with enhanced OpenAPI configuration and CORS support."""

import asyncio
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from config import get_settings
from db.base import Base
from db.database import engine
from exception_handlers import http_exception_handler, unhandled_exception_handler, validation_exception_handler
from logging_config import setup_logging
from models import Category, Dataset, Layer, SharedAnalysis  # noqa: F401  # Register models with Base metadata
from routers import analysis, categories, cog, datasets, hbl_area, health, layers, seed, species
from services.cleanup import cleanup_shared_analyses

settings = get_settings()

# Strong references to background tasks so they aren't garbage-collected
# while still running (asyncio only keeps a weak reference).
_background_tasks: set[asyncio.Task] = set()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler for startup and shutdown events."""
    # Configure colored logging (must run after uvicorn's dictConfig)
    setup_logging(settings.log_level)

    # Configure GDAL for optimized S3 COG access
    gdal_env = {
        "GDAL_DISABLE_READDIR_ON_OPEN": "EMPTY_DIR",
        "GDAL_HTTP_MERGE_CONSECUTIVE_RANGES": "YES",
        "GDAL_HTTP_MULTIPLEX": "YES",
        "GDAL_HTTP_VERSION": "2",
        "GDAL_CACHEMAX": "200",
        "GDAL_BAND_BLOCK_CACHE": "HASHSET",
        "CPL_VSIL_CURL_CACHE_SIZE": "200000000",
        "CPL_VSIL_CURL_ALLOWED_EXTENSIONS": ".tif,.TIF,.tiff",
        "VSI_CACHE": "TRUE",
        "VSI_CACHE_SIZE": "5000000",
        "AWS_REGION": settings.aws_region,
    }
    for key, value in gdal_env.items():
        os.environ.setdefault(key, value)

    # Create database tables if they don't exist.
    # TODO: Replace with Alembic migrations once the data model is stable.
    Base.metadata.create_all(bind=engine)

    # Schedule nightly cleanup of expired shared analyses (runs at 03:00 UTC).
    # fastapi-utilities `@repeat_at` returns a wrapper that *is* the cron loop
    # for async functions, so awaiting it would block startup forever — run it
    # as a background task instead.
    cleanup_task = asyncio.create_task(cleanup_shared_analyses())
    _background_tasks.add(cleanup_task)
    cleanup_task.add_done_callback(_background_tasks.discard)

    yield


# OpenAPI tags metadata for documentation organization
tags_metadata = [
    {
        "name": "Health",
        "description": "Health check endpoints for monitoring service status.",
    },
    {
        "name": "COG",
        "description": "Cloud Optimized GeoTIFF (COG) tile serving endpoints powered by TiTiler.",
    },
    {
        "name": "Layers",
        "description": "Read-only endpoints for geospatial layer metadata.",
    },
    {
        "name": "Categories",
        "description": "Read-only endpoints for category metadata and related datasets.",
    },
    {
        "name": "Datasets",
        "description": "Read-only endpoints for dataset metadata and related layers.",
    },
    {
        "name": "Seed",
        "description": "Database seeding endpoint for populating data from metadata.json.",
    },
    {
        "name": "Analysis",
        "description": "Zonal statistics analysis endpoints.",
    },
    {
        "name": "Species",
        "description": "Read-only endpoints for species names and photos.",
    },
]

app = FastAPI(
    title=settings.title,
    description=settings.description,
    version=settings.version,
    contact={
        "name": settings.contact_name,
        "url": settings.contact_url,
        "email": settings.contact_email,
    },
    license_info={
        "name": settings.license_name,
        "url": settings.license_url,
    },
    openapi_tags=tags_metadata,
    lifespan=lifespan,
    root_path=settings.root_path,
)

# Register centralized exception handlers
app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, unhandled_exception_handler)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=settings.cors_allow_credentials,
    allow_methods=settings.cors_allow_methods,
    allow_headers=settings.cors_allow_headers,
)

# Include routers
app.include_router(health.router)
app.include_router(cog.router, prefix="/cog", tags=["COG"])
app.include_router(layers.router, prefix="/layers", tags=["Layers"])
app.include_router(categories.router, prefix="/categories", tags=["Categories"])
app.include_router(datasets.router, prefix="/datasets", tags=["Datasets"])
app.include_router(seed.router, prefix="/seed", tags=["Seed"])
app.include_router(analysis.router, prefix="/analysis", tags=["Analysis"])
app.include_router(hbl_area.router, prefix="/hbl-area", tags=["HBL Area"])
app.include_router(species.router, prefix="/species", tags=["Species"])


@app.get(
    "/",
    summary="API Discovery",
    description="Root endpoint providing API information and available endpoints.",
    tags=["Health"],
)
def root():
    """Root endpoint with API information."""
    return {
        "title": settings.title,
        "version": settings.version,
        "docs": "/docs",
        "redoc": "/redoc",
        "health": "/health",
        "cog": "/cog",
        "layers": "/layers",
        "categories": "/categories",
        "datasets": "/datasets",
        "seed": "/seed",
        "analysis": "/analysis",
        "hbl_area": "/hbl-area",
        "species": "/species",
    }
