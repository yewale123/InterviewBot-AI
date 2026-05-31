import secrets
import asyncio
from datetime import datetime, timezone
from typing import List
from fastapi import BackgroundTasks
from sqlalchemy.orm import Session
from ..models.candidate import Candidate, CandidateStatus
from ..models.interview import Interview, InterviewSlot, InterviewStatus


async def schedule_interviews_for_candidates(
    recruiter_id: int,
    candidate_ids: List[int],
    db: Session,
    background_tasks: BackgroundTasks,
) -> List[Interview]:
    available_slots = (
        db.query(InterviewSlot)
        .filter(
            InterviewSlot.recruiter_id == recruiter_id,
            InterviewSlot.is_available == True,
            InterviewSlot.start_time > datetime.now(timezone.utc),
        )
        .order_by(InterviewSlot.start_time)
        .all()
    )

    candidates = (
        db.query(Candidate)
        .filter(
            Candidate.id.in_(candidate_ids),
            Candidate.status == CandidateStatus.pending,
        )
        .all()
    )

    scheduled: List[Interview] = []

    for i, candidate in enumerate(candidates):
        if i >= len(available_slots):
            break

        slot = available_slots[i]
        slot.is_available = False

        interview = Interview(
            candidate_id=candidate.id,
            recruiter_id=recruiter_id,
            slot_id=slot.id,
            status=InterviewStatus.scheduled,
            confirmation_token=secrets.token_urlsafe(32),
        )
        db.add(interview)
        candidate.status = CandidateStatus.scheduled

        db.flush()

        interview_id = interview.id
        # Single task: create Meet link first, then send email
        background_tasks.add_task(_process_interview_task, interview_id)

        scheduled.append(interview)

    db.commit()
    for iv in scheduled:
        db.refresh(iv)

    return scheduled


def _process_interview_task(interview_id: int):
    asyncio.run(_process_interview_async(interview_id))


async def _process_interview_async(interview_id: int):
    from ..database import SessionLocal
    from .google_calendar import create_calendar_event
    from .email_service import send_interview_invitation

    db = SessionLocal()
    try:
        interview = db.query(Interview).filter(Interview.id == interview_id).first()
        if not interview:
            return

        # Step 1: Create Google Calendar event + Meet link
        try:
            await create_calendar_event(interview_id)
            # Refresh to get updated meet link
            db.refresh(interview)
        except Exception as e:
            print(f"[Calendar Error] interview {interview_id}: {e}")

        # Step 2: Send invitation email (with Meet link if available)
        try:
            await send_interview_invitation(interview, db)
        except Exception as e:
            print(f"[Email Error] interview {interview_id}: {e}")

    finally:
        db.close()
