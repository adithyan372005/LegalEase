from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import User, ClientCase, CaseRequest, Review
from schemas.clients import CaseSubmission, CasePrediction, ClientCaseResponse, CaseRequestCreate, CaseRequestResponse, ReviewCreate, ReviewResponse
from routers.auth import require_role
from ml.predictor import predict_case
from routers.lawyers import get_top_lawyers
from typing import List
import json

router = APIRouter()

@router.post("/submit-case", response_model=CasePrediction)
async def submit_case(
    case_data: CaseSubmission,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("client"))
):
    try:
        # Debug logging
        print(f"[DEBUG] Case submission by user: ID={current_user.id}, Role={current_user.role}, Name={current_user.name}")
        print(f"[DEBUG] Case description length: {len(case_data.description)}")
        
        # Get ML predictions
        predictions = predict_case(case_data.description)
        print(f"[DEBUG] ML Predictions: {predictions}")
        
        # Save case to database
        new_case = ClientCase(
            client_id=current_user.id,
            description=case_data.description,
            predicted_case_type=predictions["predicted_case_type"],
            predicted_win_probability=predictions["predicted_win_probability"],
            predicted_duration_months=predictions["predicted_duration_months"]
        )
        
        print(f"[DEBUG] Creating new case with client_id={current_user.id}")
        db.add(new_case)
        
        try:
            db.commit()
            print(f"[DEBUG] Case committed to database successfully")
        except Exception as commit_error:
            print(f"[ERROR] Failed to commit case to database: {commit_error}")
            db.rollback()
            raise HTTPException(status_code=500, detail=f"Database commit failed: {str(commit_error)}")
        
        try:
            db.refresh(new_case)
            print(f"[DEBUG] Case refreshed, new case ID: {new_case.id}")
        except Exception as refresh_error:
            print(f"[ERROR] Failed to refresh case: {refresh_error}")
            # Continue anyway, as the case is already committed
        
        # Get recommended lawyers
        from routers.lawyers import get_top_lawyers
        
        # Mock the dependencies for get_top_lawyers
        class MockQuery:
            def __init__(self, case_type, location):
                self.case_type = case_type
                self.location = location
        
        # Get top lawyers for this case type and client location
        top_lawyers_result = await get_top_lawyers(
            case_type=predictions["predicted_case_type"],
            client_location=current_user.location,
            db=db,
            current_user=current_user
        )
        
        # Format recommended lawyers
        recommended_lawyers = []
        for lawyer in top_lawyers_result:
            recommended_lawyers.append({
                "id": lawyer.id,
                "name": lawyer.name,
                "experience": lawyer.experience,
                "location": lawyer.location,
                "profile_pic": lawyer.profile_pic,
                "specialization": lawyer.specialization,
                "win_rate": round(lawyer.win_rate * 100, 1),
                "total_cases": lawyer.total_cases,
                "case_type_win_rate": round(lawyer.case_type_win_rate * 100, 1) if lawyer.case_type_win_rate else None,
                "email": lawyer.email
            })
        
        return CasePrediction(
            predicted_case_type=predictions["predicted_case_type"],
            predicted_win_probability=round(predictions["predicted_win_probability"], 3),
            predicted_duration_months=predictions["predicted_duration_months"],
            classification_reason=predictions["classification_reason"],
            recommended_lawyers=recommended_lawyers
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing case: {str(e)}")

@router.get("/my-cases", response_model=List[ClientCaseResponse])
async def get_my_cases(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("client"))
):
    try:
        print(f"[DEBUG] Fetching cases for user: ID={current_user.id}, Role={current_user.role}")
        
        cases = db.query(ClientCase).filter(
            ClientCase.client_id == current_user.id,
            ClientCase.is_deleted == False
        ).order_by(ClientCase.created_at.desc()).all()
        
        print(f"[DEBUG] Found {len(cases)} cases for user {current_user.id}")
        
        if cases:
            print(f"[DEBUG] Sample case data: ID={cases[0].id}, Type={cases[0].predicted_case_type}, Description length={len(cases[0].description)}")
        
        return cases
        
    except Exception as e:
        print(f"[ERROR] Error fetching cases for user {current_user.id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching cases: {str(e)}")

@router.get("/debug-cases")
async def debug_cases(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("client"))
):
    """Debug endpoint to check case data and database state"""
    try:
        # Get all cases for this user
        cases = db.query(ClientCase).filter(ClientCase.client_id == current_user.id).all()
        
        # Get total count of cases in database
        total_cases = db.query(ClientCase).count()
        
        # Get cases for this specific user
        user_cases_count = db.query(ClientCase).filter(ClientCase.client_id == current_user.id).count()
        
        debug_info = {
            "user_id": current_user.id,
            "user_role": current_user.role,
            "user_name": current_user.name,
            "total_cases_in_db": total_cases,
            "user_cases_count": user_cases_count,
            "cases": []
        }
        
        for case in cases:
            debug_info["cases"].append({
                "id": case.id,
                "client_id": case.client_id,
                "description": case.description[:100] + "..." if len(case.description) > 100 else case.description,
                "predicted_case_type": case.predicted_case_type,
                "predicted_win_probability": case.predicted_win_probability,
                "predicted_duration_months": case.predicted_duration_months,
                "created_at": case.created_at.isoformat() if case.created_at else None
            })
        
        print(f"[DEBUG] Debug info: {json.dumps(debug_info, indent=2, default=str)}")
        return debug_info
        
    except Exception as e:
        print(f"[ERROR] Debug endpoint error: {str(e)}")
        return {"error": str(e)}

@router.delete("/cases/{case_id}")
async def delete_case(
    case_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("client"))
):
    """Soft delete a client case"""
    try:
        # Find the case and verify ownership
        case = db.query(ClientCase).filter(
            ClientCase.id == case_id,
            ClientCase.client_id == current_user.id,
            ClientCase.is_deleted == False
        ).first()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        # Soft delete
        case.is_deleted = True
        db.commit()
        
        return {"success": True}
        
    except Exception as e:
        print(f"[ERROR] Error deleting case {case_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error deleting case: {str(e)}")

@router.post("/requests", response_model=CaseRequestResponse)
async def create_case_request(
    request_data: CaseRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("client"))
):
    """Create a case request to a lawyer"""
    try:
        # Verify the case belongs to the current user
        case = db.query(ClientCase).filter(
            ClientCase.id == request_data.client_case_id,
            ClientCase.client_id == current_user.id,
            ClientCase.is_deleted == False
        ).first()
        
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
        
        # Check if request already exists
        existing_request = db.query(CaseRequest).filter(
            CaseRequest.client_case_id == request_data.client_case_id,
            CaseRequest.lawyer_id == request_data.lawyer_id
        ).first()
        
        if existing_request:
            raise HTTPException(status_code=400, detail="Request already exists for this lawyer")
        
        # Create the request
        new_request = CaseRequest(
            client_case_id=request_data.client_case_id,
            lawyer_id=request_data.lawyer_id,
            client_id=current_user.id,
            status='pending'
        )
        
        db.add(new_request)
        
        # Update case status to pending
        case.status = 'pending'
        
        db.commit()
        db.refresh(new_request)
        
        return new_request
        
    except Exception as e:
        print(f"[ERROR] Error creating case request: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating request: {str(e)}")

@router.get("/requests", response_model=List[CaseRequestResponse])
async def get_client_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("client"))
):
    """Get all case requests for the current client"""
    try:
        requests = db.query(CaseRequest).filter(
            CaseRequest.client_id == current_user.id
        ).order_by(CaseRequest.created_at.desc()).all()
        
        return requests
        
    except Exception as e:
        print(f"[ERROR] Error fetching client requests: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching requests: {str(e)}")

@router.post("/reviews", response_model=ReviewResponse)
async def create_review(
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("client"))
):
    """Create a review for a lawyer"""
    try:
        # Validate rating
        if not (1 <= review_data.rating <= 5):
            raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
        
        # Check if client can review this lawyer for this case
        case_request = db.query(CaseRequest).filter(
            CaseRequest.client_id == current_user.id,
            CaseRequest.lawyer_id == review_data.lawyer_id,
            CaseRequest.client_case_id == review_data.case_id,
            CaseRequest.status == 'accepted'
        ).first()
        
        if not case_request:
            # Check if case is completed
            case = db.query(ClientCase).filter(
                ClientCase.id == review_data.case_id,
                ClientCase.client_id == current_user.id,
                ClientCase.status == 'completed'
            ).first()
            
            if not case:
                raise HTTPException(
                    status_code=403, 
                    detail="You can only review this lawyer after they accepted your case or the case is completed"
                )
        
        # Check if review already exists
        existing_review = db.query(Review).filter(
            Review.client_id == current_user.id,
            Review.lawyer_id == review_data.lawyer_id,
            Review.case_id == review_data.case_id
        ).first()
        
        if existing_review:
            raise HTTPException(status_code=400, detail="You have already reviewed this lawyer for this case")
        
        # Create the review
        new_review = Review(
            client_id=current_user.id,
            lawyer_id=review_data.lawyer_id,
            case_id=review_data.case_id,
            rating=review_data.rating,
            comment=review_data.comment
        )
        
        db.add(new_review)
        db.commit()
        db.refresh(new_review)
        
        return new_review
        
    except Exception as e:
        print(f"[ERROR] Error creating review: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating review: {str(e)}")