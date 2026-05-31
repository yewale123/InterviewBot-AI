import enum
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Enum, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class InterviewStatus(str, enum.Enum):
    scheduled = "scheduled"
    confirmed = "confirmed"
    cancelled = "cancelled"
    completed = "completed"
    no_show = "no_show"


class InterviewSlot(Base):
    __tablename__ = "interview_slots"

    id = Column(Integer, primary_key=True, index=True)
    recruiter_id = Column(Integer, ForeignKey("recruiters.id"), nullable=False)
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=False)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    recruiter = relationship("Recruiter", back_populates="slots")
    interview = relationship("Interview", back_populates="slot", uselist=False)


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    recruiter_id = Column(Integer, ForeignKey("recruiters.id"), nullable=False)
    slot_id = Column(Integer, ForeignKey("interview_slots.id"), nullable=False)
    google_meet_link = Column(String(500), nullable=True)
    google_calendar_event_id = Column(String(255), nullable=True)
    status = Column(Enum(InterviewStatus), default=InterviewStatus.scheduled)
    invitation_sent = Column(Boolean, default=False)
    reminder_sent = Column(Boolean, default=False)
    confirmation_token = Column(String(255), nullable=True, unique=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    candidate = relationship("Candidate", back_populates="interviews")
    recruiter = relationship("Recruiter", back_populates="interviews")
    slot = relationship("InterviewSlot", back_populates="interview")
