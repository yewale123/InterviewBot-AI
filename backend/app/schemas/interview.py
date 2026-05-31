from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from ..models.interview import InterviewStatus


class SlotBase(BaseModel):
    start_time: datetime
    end_time: datetime


class SlotCreate(SlotBase):
    pass


class SlotOut(SlotBase):
    id: int
    recruiter_id: int
    is_available: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class BulkSlotCreate(BaseModel):
    recruiter_id: int
    slots: List[SlotCreate]


class InterviewCreate(BaseModel):
    candidate_id: int
    recruiter_id: int
    slot_id: int


class InterviewOut(BaseModel):
    id: int
    candidate_id: int
    recruiter_id: int
    slot_id: int
    google_meet_link: Optional[str] = None
    status: InterviewStatus
    invitation_sent: bool
    reminder_sent: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ScheduleRequest(BaseModel):
    recruiter_id: int
    candidate_ids: List[int]


class ConfirmInterview(BaseModel):
    token: str
