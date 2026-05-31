from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..schemas.interview import ScheduleRequest, InterviewOut
from ..services.ai_scheduler import schedule_interviews_for_candidates

router = APIRouter(prefix="/scheduler", tags=["scheduler"])


@router.post("/auto-schedule", response_model=List[InterviewOut])
async def auto_schedule(
    data: ScheduleRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    interviews = await schedule_interviews_for_candidates(
        recruiter_id=data.recruiter_id,
        candidate_ids=data.candidate_ids,
        db=db,
        background_tasks=background_tasks,
    )
    if not interviews:
        raise HTTPException(
            400,
            "No available slots to assign. Add more availability slots for the recruiter.",
        )
    return interviews
