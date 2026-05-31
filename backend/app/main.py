from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from .config import get_settings
from .database import engine, Base, SessionLocal
from .routers import (
    candidates_router, recruiters_router, slots_router,
    interviews_router, scheduler_router, auth_router,
)

settings = get_settings()

Base.metadata.create_all(bind=engine)

scheduler = AsyncIOScheduler()


async def _send_pending_reminders():
    from .models.interview import Interview, InterviewStatus
    from .services.email_service import send_reminder_email

    db = SessionLocal()
    try:
        tomorrow_start = datetime.now(timezone.utc) + timedelta(hours=20)
        tomorrow_end = datetime.now(timezone.utc) + timedelta(hours=28)

        interviews = (
            db.query(Interview)
            .filter(
                Interview.status == InterviewStatus.confirmed,
                Interview.reminder_sent == False,
                Interview.slot.has(
                    lambda s: s.start_time.between(tomorrow_start, tomorrow_end)
                ),
            )
            .all()
        )
        for iv in interviews:
            await send_reminder_email(iv, db)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler.add_job(_send_pending_reminders, "interval", hours=1)
    scheduler.start()
    yield
    scheduler.shutdown()


app = FastAPI(
    title="InterviewBot AI",
    description="AI-powered interview scheduling automation platform",
    version="1.0.0",
    lifespan=lifespan,
    redirect_slashes=False,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(candidates_router, prefix="/api/v1")
app.include_router(recruiters_router, prefix="/api/v1")
app.include_router(slots_router, prefix="/api/v1")
app.include_router(interviews_router, prefix="/api/v1")
app.include_router(scheduler_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")


@app.get("/")
def root():
    return {"message": "InterviewBot AI API", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}
