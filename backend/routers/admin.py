from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import User, Verdict, LawyerCase
from schemas.admin import VerdictUpload, VerdictResponse
from routers.auth import require_role
from typing import List

router = APIRouter()

@router.post("/upload-verdict", response_model=VerdictResponse)
async def upload_verdict(
    verdict_data: VerdictUpload,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    # Verify lawyers exist
    lawyer1 = db.query(User).filter(User.id == verdict_data.lawyer1_id, User.role == "lawyer").first()
    lawyer2 = db.query(User).filter(User.id == verdict_data.lawyer2_id, User.role == "lawyer").first()
    winner = db.query(User).filter(User.id == verdict_data.winner_id, User.role == "lawyer").first()
    
    if not lawyer1 or not lawyer2 or not winner:
        raise HTTPException(status_code=404, detail="Invalid lawyer IDs")
    
    if verdict_data.winner_id not in [verdict_data.lawyer1_id, verdict_data.lawyer2_id]:
        raise HTTPException(status_code=400, detail="Winner must be one of the two lawyers")
    
    # Create verdict
    new_verdict = Verdict(
        case_title=verdict_data.case_title,
        lawyer1_id=verdict_data.lawyer1_id,
        lawyer2_id=verdict_data.lawyer2_id,
        winner_id=verdict_data.winner_id,
        location=verdict_data.location,
        case_type=verdict_data.case_type
    )
    
    db.add(new_verdict)
    db.commit()
    db.refresh(new_verdict)
    
    # Update lawyer_cases table
    # Winner gets a win
    winner_case = LawyerCase(
        lawyer_id=verdict_data.winner_id,
        case_type=verdict_data.case_type or "General",
        result="win"
    )
    db.add(winner_case)
    
    # Loser gets a loss
    loser_id = verdict_data.lawyer1_id if verdict_data.winner_id == verdict_data.lawyer2_id else verdict_data.lawyer2_id
    loser_case = LawyerCase(
        lawyer_id=loser_id,
        case_type=verdict_data.case_type or "General",
        result="loss"
    )
    db.add(loser_case)
    
    db.commit()
    
    # Return verdict with lawyer names
    response = VerdictResponse(
        id=new_verdict.id,
        case_title=new_verdict.case_title,
        lawyer1_id=new_verdict.lawyer1_id,
        lawyer2_id=new_verdict.lawyer2_id,
        winner_id=new_verdict.winner_id,
        location=new_verdict.location,
        case_type=new_verdict.case_type,
        created_at=new_verdict.created_at,
        lawyer1_name=lawyer1.name,
        lawyer2_name=lawyer2.name,
        winner_name=winner.name
    )
    
    return response

@router.get("/verdicts", response_model=List[VerdictResponse])
async def get_verdicts(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    verdicts = db.query(Verdict).all()
    
    result = []
    for verdict in verdicts:
        lawyer1 = db.query(User).filter(User.id == verdict.lawyer1_id).first()
        lawyer2 = db.query(User).filter(User.id == verdict.lawyer2_id).first()
        winner = db.query(User).filter(User.id == verdict.winner_id).first()
        
        result.append(VerdictResponse(
            id=verdict.id,
            case_title=verdict.case_title,
            lawyer1_id=verdict.lawyer1_id,
            lawyer2_id=verdict.lawyer2_id,
            winner_id=verdict.winner_id,
            location=verdict.location,
            case_type=verdict.case_type,
            created_at=verdict.created_at,
            lawyer1_name=lawyer1.name if lawyer1 else None,
            lawyer2_name=lawyer2.name if lawyer2 else None,
            winner_name=winner.name if winner else None
        ))
    
    return result

@router.get("/lawyers", response_model=List[dict])
async def get_all_lawyers(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    lawyers = db.query(User).filter(User.role == "lawyer").all()
    return [{"id": lawyer.id, "name": lawyer.name, "email": lawyer.email} for lawyer in lawyers]