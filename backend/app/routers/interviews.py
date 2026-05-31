from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models.interview import Interview, InterviewStatus
from ..models.candidate import CandidateStatus
from ..schemas.interview import InterviewOut, ConfirmInterview
from ..services.email_service import send_interview_invitation, send_confirmation_email

router = APIRouter(prefix="/interviews", tags=["interviews"])


@router.get("", response_model=List[InterviewOut])
def list_interviews(status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Interview)
    if status:
        query = query.filter(Interview.status == status)
    return query.order_by(Interview.created_at.desc()).all()


@router.get("/{interview_id}", response_model=InterviewOut)
def get_interview(interview_id: int, db: Session = Depends(get_db)):
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(404, "Interview not found")
    return interview


@router.post("/{interview_id}/send-invitation", response_model=InterviewOut)
async def send_invitation(
    interview_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(404, "Interview not found")

    background_tasks.add_task(send_interview_invitation, interview, db)
    interview.invitation_sent = True
    db.commit()
    db.refresh(interview)
    return interview


@router.post("/confirm", response_model=InterviewOut)
async def confirm_interview(
    data: ConfirmInterview,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    interview = db.query(Interview).filter(
        Interview.confirmation_token == data.token
    ).first()
    if not interview:
        raise HTTPException(404, "Invalid or expired confirmation token")

    if interview.status == InterviewStatus.confirmed:
        return interview

    interview.status = InterviewStatus.confirmed
    interview.candidate.status = CandidateStatus.confirmed
    db.commit()

    background_tasks.add_task(send_confirmation_email, interview, db)
    db.refresh(interview)
    return interview


@router.patch("/{interview_id}/cancel", response_model=InterviewOut)
def cancel_interview(interview_id: int, db: Session = Depends(get_db)):
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(404, "Interview not found")
    if interview.status == InterviewStatus.cancelled:
        raise HTTPException(400, "Interview is already cancelled")

    interview.status = InterviewStatus.cancelled
    interview.slot.is_available = True
    interview.candidate.status = CandidateStatus.cancelled
    db.commit()
    db.refresh(interview)
    return interview
