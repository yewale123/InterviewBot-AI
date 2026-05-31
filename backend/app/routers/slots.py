from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models.interview import InterviewSlot
from ..schemas.interview import SlotOut, BulkSlotCreate

router = APIRouter(prefix="/slots", tags=["slots"])


@router.get("", response_model=List[SlotOut])
def list_slots(
    recruiter_id: Optional[int] = None,
    available_only: bool = False,
    db: Session = Depends(get_db),
):
    query = db.query(InterviewSlot)
    if recruiter_id:
        query = query.filter(InterviewSlot.recruiter_id == recruiter_id)
    if available_only:
        query = query.filter(InterviewSlot.is_available == True)
    return query.order_by(InterviewSlot.start_time).all()


@router.post("/bulk", response_model=List[SlotOut], status_code=201)
def create_bulk_slots(data: BulkSlotCreate, db: Session = Depends(get_db)):
    slots = []
    for slot_data in data.slots:
        slot = InterviewSlot(
            recruiter_id=data.recruiter_id,
            start_time=slot_data.start_time,
            end_time=slot_data.end_time,
        )
        db.add(slot)
        slots.append(slot)
    db.commit()
    for s in slots:
        db.refresh(s)
    return slots


@router.delete("/{slot_id}", status_code=204)
def delete_slot(slot_id: int, db: Session = Depends(get_db)):
    slot = db.query(InterviewSlot).filter(InterviewSlot.id == slot_id).first()
    if not slot:
        raise HTTPException(404, "Slot not found")
    if not slot.is_available:
        raise HTTPException(400, "Cannot delete a slot that is already assigned to an interview")
    db.delete(slot)
    db.commit()
