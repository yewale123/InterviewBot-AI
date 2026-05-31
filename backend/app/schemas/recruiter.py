from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class RecruiterBase(BaseModel):
    name: str
    email: EmailStr


class RecruiterCreate(RecruiterBase):
    pass


class RecruiterOut(RecruiterBase):
    id: int
    google_calendar_id: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
