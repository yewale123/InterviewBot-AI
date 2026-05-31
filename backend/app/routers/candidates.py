from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.candidate import Candidate
from ..models.interview import Interview, InterviewSlot
from ..schemas.candidate import CandidateCreate, CandidateUpdate, CandidateOut
from ..services.excel_parser import parse_candidates_excel

router = APIRouter(prefix="/candidates", tags=["candidates"])


@router.get("", response_model=List[CandidateOut])
def list_candidates(db: Session = Depends(get_db)):
    return db.query(Candidate).order_by(Candidate.created_at.desc()).all()


@router.post("", response_model=CandidateOut, status_code=201)
def create_candidate(data: CandidateCreate, db: Session = Depends(get_db)):
    candidate = Candidate(**data.model_dump())
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    return candidate


@router.post("/upload", response_model=List[CandidateOut], status_code=201)
async def upload_candidates(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename or not file.filename.endswith((".xlsx", ".xls")):
        raise HTTPException(400, "Only Excel files (.xlsx, .xls) are supported")

    contents = await file.read()
    try:
        candidates_data = parse_candidates_excel(contents)
    except ValueError as e:
        raise HTTPException(400, str(e))

    created = []
    for data in candidates_data:
        existing = db.query(Candidate).filter(Candidate.email == data["email"]).first()
        if not existing:
            candidate = Candidate(**data)
            db.add(candidate)
            created.append(candidate)

    db.commit()
    for c in created:
        db.refresh(c)
    return created


@router.get("/{candidate_id}", response_model=CandidateOut)
def get_candidate(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(404, "Candidate not found")
    return candidate


@router.patch("/{candidate_id}", response_model=CandidateOut)
def update_candidate(candidate_id: int, data: CandidateUpdate, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(404, "Candidate not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(candidate, key, value)
    db.commit()
    db.refresh(candidate)
    return candidate


@router.delete("/{candidate_id}", status_code=204)
def delete_candidate(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(404, "Candidate not found")

    # Free up slots and delete linked interviews first
    interviews = db.query(Interview).filter(Interview.candidate_id == candidate_id).all()
    for interview in interviews:
        slot = db.query(InterviewSlot).filter(InterviewSlot.id == interview.slot_id).first()
        if slot:
            slot.is_available = True
        db.delete(interview)

    db.delete(candidate)
    db.commit()
