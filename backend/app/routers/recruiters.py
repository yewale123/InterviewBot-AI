from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.recruiter import Recruiter
from ..schemas.recruiter import RecruiterCreate, RecruiterOut

router = APIRouter(prefix="/recruiters", tags=["recruiters"])


@router.get("", response_model=List[RecruiterOut])
def list_recruiters(db: Session = Depends(get_db)):
    return db.query(Recruiter).all()


@router.post("", response_model=RecruiterOut, status_code=201)
def create_recruiter(data: RecruiterCreate, db: Session = Depends(get_db)):
    existing = db.query(Recruiter).filter(Recruiter.email == data.email).first()
    if existing:
        raise HTTPException(400, "Recruiter with this email already exists")
    recruiter = Recruiter(**data.model_dump())
    db.add(recruiter)
    db.commit()
    db.refresh(recruiter)
    return recruiter


@router.get("/{recruiter_id}", response_model=RecruiterOut)
def get_recruiter(recruiter_id: int, db: Session = Depends(get_db)):
    recruiter = db.query(Recruiter).filter(Recruiter.id == recruiter_id).first()
    if not recruiter:
        raise HTTPException(404, "Recruiter not found")
    return recruiter


@router.delete("/{recruiter_id}", status_code=204)
def delete_recruiter(recruiter_id: int, db: Session = Depends(get_db)):
    recruiter = db.query(Recruiter).filter(Recruiter.id == recruiter_id).first()
    if not recruiter:
        raise HTTPException(404, "Recruiter not found")
    db.delete(recruiter)
    db.commit()
