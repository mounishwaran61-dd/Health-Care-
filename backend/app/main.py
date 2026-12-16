from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import analytics, appointments, auth, records, users
from app.core.config import get_settings
from app.database.seed import seed_demo_data
from app.database.session import Base, SessionLocal, engine
import app.models  # noqa: F401  # Ensure all SQLAlchemy models are registered

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize database tables and optional local demo data on startup."""
    Base.metadata.create_all(bind=engine)
    if settings.ENVIRONMENT == "development":
        db = SessionLocal()
        try:
            seed_demo_data(db)
        finally:
            db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="REST API for MediCare – Healthcare Management System",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "service": settings.APP_NAME, "docs": "/api/docs"}


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok", "environment": settings.ENVIRONMENT}


app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(appointments.router, prefix="/api")
app.include_router(records.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
