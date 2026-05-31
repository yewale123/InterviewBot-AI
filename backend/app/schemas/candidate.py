from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
from ..models.candidate import CandidateStatus


class CandidateBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    position: Optional[str] = None


class CandidateCreate(CandidateBase):
    pass


class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    position: Optional[str] = None
    status: Optional[CandidateStatus] = None


class CandidateOut(CandidateBase):
    id: int
    status: CandidateStatus
    created_at: datetime

    model_config = {"from_attributes": True}
