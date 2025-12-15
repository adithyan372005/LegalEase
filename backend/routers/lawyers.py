from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from database.connection import get_db
from database.models import User, LawyerCase, CaseRequest, Review, ClientCase
from schemas.lawyers import LawyerProfileUpdate, LawyerStats, TopLawyer, LawyerDetailsResponse, LawyerRequestResponse
from schemas.clients import CaseRequestResponse
from routers.auth import require_role, get_current_user
from typing import List, Optional

router = APIRouter()

@router.put("/profile")
async def update_profile(
    profile_data: LawyerProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("lawyer"))
):
    # Update only provided fields
    if profile_data.name is not None:
        current_user.name = profile_data.name
    if profile_data.experience is not None:
        current_user.experience = profile_data.experience
    if profile_data.location is not None:
        current_user.location = profile_data.location
    if profile_data.profile_pic is not None:
        current_user.profile_pic = profile_data.profile_pic
    if profile_data.specialization is not None:
        current_user.specialization = profile_data.specialization
    
    db.commit()
    db.refresh(current_user)
    
    return {"message": "Profile updated successfully"}

@router.get("/stats", response_model=LawyerStats)
async def get_lawyer_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("lawyer"))
):
    # Get all cases for current lawyer
    cases = db.query(LawyerCase).filter(LawyerCase.lawyer_id == current_user.id).all()
    
    total_cases = len(cases)
    wins = len([case for case in cases if case.result == "win"])
    losses = total_cases - wins
    win_rate = wins / total_cases if total_cases > 0 else 0.0
    
    # Calculate case type stats
    case_type_stats = {}
    for case in cases:
        case_type = case.case_type
        if case_type not in case_type_stats:
            case_type_stats[case_type] = {"wins": 0, "losses": 0}
        
        if case.result == "win":
            case_type_stats[case_type]["wins"] += 1
        else:
            case_type_stats[case_type]["losses"] += 1
    
    return LawyerStats(
        lawyer_id=current_user.id,
        lawyer_name=current_user.name,
        total_cases=total_cases,
        wins=wins,
        losses=losses,
        win_rate=win_rate,
        case_type_stats=case_type_stats
    )

@router.get("/top", response_model=List[TopLawyer])
async def get_top_lawyers(
    case_type: Optional[str] = Query(None),
    client_location: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get all lawyers with their stats
    lawyers_query = db.query(User).filter(User.role == "lawyer")
    
    # Filter by location if provided
    if client_location:
        lawyers_query = lawyers_query.filter(User.location == client_location)
    
    lawyers = lawyers_query.all()
    
    top_lawyers = []
    
    for lawyer in lawyers:
        # Get cases for this lawyer
        cases_query = db.query(LawyerCase).filter(LawyerCase.lawyer_id == lawyer.id)
        
        # Filter by case type if provided
        if case_type:
            cases = cases_query.filter(LawyerCase.case_type == case_type).all()
        else:
            cases = cases_query.all()
        
        total_cases = len(cases)
        # Temporarily allow lawyers with 0 cases for debugging
        # if total_cases == 0:
        #     continue
            
        wins = len([case for case in cases if case.result == "win"])
        win_rate = wins / total_cases if total_cases > 0 else 0.0
        
        # Calculate case type specific win rate
        case_type_win_rate = None
        if case_type:
            case_type_cases = [case for case in cases if case.case_type == case_type]
            if case_type_cases:
                case_type_wins = len([case for case in case_type_cases if case.result == "win"])
                case_type_win_rate = case_type_wins / len(case_type_cases)
        
        top_lawyers.append(TopLawyer(
            id=lawyer.id,
            name=lawyer.name,
            experience=lawyer.experience or 0,
            location=lawyer.location,
            profile_pic=lawyer.profile_pic,
            specialization=lawyer.specialization,
            win_rate=win_rate,
            total_cases=total_cases,
            case_type_win_rate=case_type_win_rate
        ))
    
    # Updated ML tie-breaking logic
    def sort_key(lawyer):
        # Get same case type count
        same_type_cases = [case for case in db.query(LawyerCase).filter(LawyerCase.lawyer_id == lawyer.id).all() if case.case_type == case_type] if case_type else []
        same_type_count = len(same_type_cases)
        
        # Location match (1 if match, 0 if not)
        location_match = 1 if client_location and lawyer.location == client_location else 0
        
        return (
            lawyer.win_rate,
            same_type_count,
            lawyer.experience or 0,
            lawyer.total_cases,
            location_match
        )
    
    # Sort by composite key, limit to top 4
    top_lawyers.sort(key=sort_key, reverse=True)
    
    # Add email to response for hover details
    for lawyer in top_lawyers:
        lawyer_user = db.query(User).filter(User.id == lawyer.id).first()
        if lawyer_user:
            lawyer.email = lawyer_user.email
    
    return top_lawyers[:4]

@router.get("/all")
async def get_all_lawyers(
    case_type: Optional[str] = Query(None, description="Case type to calculate specific win rates for"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all lawyers with case-type specific win rates"""
    try:
        # Get all lawyers
        lawyers_query = db.query(User).filter(User.role == "lawyer").all()
        
        if not lawyers_query:
            return []
        
        lawyers_data = []
        
        for lawyer in lawyers_query:
            # Get all cases for this lawyer
            lawyer_cases = db.query(LawyerCase).filter(LawyerCase.lawyer_id == lawyer.id).all()
            
            total_cases = len(lawyer_cases)
            
            # Calculate case-type specific win rate
            win_rate_case_type = None
            cases_of_type = 0
            
            if case_type:
                # Filter cases by case type
                type_cases = [case for case in lawyer_cases if case.case_type and case.case_type.lower() == case_type.lower()]
                cases_of_type = len(type_cases)
                
                if cases_of_type > 0:
                    type_wins = len([case for case in type_cases if case.result == "win"])
                    win_rate_case_type = type_wins / cases_of_type
            
            # Calculate overall win rate
            if total_cases > 0:
                total_wins = len([case for case in lawyer_cases if case.result == "win"])
                overall_win_rate = total_wins / total_cases
            else:
                overall_win_rate = 0.0
            
            lawyer_data = {
                "id": lawyer.id,
                "name": lawyer.name,
                "email": lawyer.email,
                "location": lawyer.location,
                "experience": lawyer.experience or 0,
                "specialization": lawyer.specialization,
                "profile_pic": lawyer.profile_pic,
                "win_rate_case_type": win_rate_case_type,
                "overall_win_rate": overall_win_rate,
                "total_cases": total_cases,
                "cases_of_type": cases_of_type
            }
            
            lawyers_data.append(lawyer_data)
        
        return lawyers_data
        
    except Exception as e:
        print(f"[ERROR] Error fetching all lawyers: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching lawyers: {str(e)}")

@router.get("/{lawyer_id}/details", response_model=LawyerDetailsResponse)
async def get_lawyer_details(
    lawyer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get full lawyer details including stats and reviews"""
    try:
        # Get lawyer
        lawyer = db.query(User).filter(User.id == lawyer_id, User.role == "lawyer").first()
        if not lawyer:
            raise HTTPException(status_code=404, detail="Lawyer not found")
        
        # Get lawyer cases
        lawyer_cases = db.query(LawyerCase).filter(LawyerCase.lawyer_id == lawyer_id).all()
        
        # Calculate stats
        total_cases = len(lawyer_cases)
        if total_cases == 0:
            win_rate = 0.0
            case_type_win_rate = {}
        else:
            wins = len([case for case in lawyer_cases if case.result == "win"])
            win_rate = wins / total_cases
            
            # Case type specific win rates
            case_type_stats = {}
            for case in lawyer_cases:
                case_type = case.case_type
                if case_type not in case_type_stats:
                    case_type_stats[case_type] = {"wins": 0, "total": 0}
                case_type_stats[case_type]["total"] += 1
                if case.result == "win":
                    case_type_stats[case_type]["wins"] += 1
            
            case_type_win_rate = {
                case_type: stats["wins"] / stats["total"] 
                for case_type, stats in case_type_stats.items()
            }
        
        # Get recent cases (last 5, excluding sensitive data)
        recent_cases = []
        for case in lawyer_cases[-5:]:
            recent_cases.append({
                "id": case.id,
                "case_type": case.case_type,
                "result": case.result,
                "created_at": case.created_at.isoformat() if case.created_at else None
            })
        
        # Get reviews
        reviews = db.query(Review).filter(Review.lawyer_id == lawyer_id).order_by(desc(Review.created_at)).all()
        
        # Calculate average rating
        average_rating = None
        if reviews:
            total_rating = sum(review.rating for review in reviews)
            average_rating = total_rating / len(reviews)
        
        # Format reviews (last 5)
        formatted_reviews = []
        for review in reviews[:5]:
            # Get client name
            client = db.query(User).filter(User.id == review.client_id).first()
            formatted_reviews.append({
                "id": review.id,
                "client_name": client.name if client else "Anonymous",
                "rating": review.rating,
                "comment": review.comment,
                "created_at": review.created_at.isoformat() if review.created_at else None
            })
        
        return LawyerDetailsResponse(
            id=lawyer.id,
            name=lawyer.name,
            email=lawyer.email,
            location=lawyer.location,
            experience=lawyer.experience,
            specialization=lawyer.specialization,
            profile_pic=lawyer.profile_pic,
            win_rate=win_rate,
            total_cases=total_cases,
            case_type_win_rate=case_type_win_rate,
            recent_cases=recent_cases,
            reviews=formatted_reviews,
            average_rating=average_rating
        )
        
    except Exception as e:
        print(f"[ERROR] Error fetching lawyer details: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching lawyer details: {str(e)}")

@router.get("/requests", response_model=List[LawyerRequestResponse])
async def get_lawyer_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("lawyer"))
):
    """Get pending requests for the current lawyer"""
    try:
        requests = db.query(CaseRequest).filter(
            CaseRequest.lawyer_id == current_user.id,
            CaseRequest.status == 'pending'
        ).order_by(CaseRequest.created_at.desc()).all()
        
        # Format response with client and case info
        formatted_requests = []
        for request in requests:
            client = db.query(User).filter(User.id == request.client_id).first()
            case = db.query(ClientCase).filter(ClientCase.id == request.client_case_id).first()
            
            formatted_requests.append(LawyerRequestResponse(
                id=request.id,
                client_case_id=request.client_case_id,
                client_id=request.client_id,
                status=request.status,
                created_at=request.created_at,
                client_name=client.name if client else "Unknown",
                case_description=case.description[:200] + "..." if case and len(case.description) > 200 else (case.description if case else "")
            ))
        
        return formatted_requests
        
    except Exception as e:
        print(f"[ERROR] Error fetching lawyer requests: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching requests: {str(e)}")

@router.post("/requests/{request_id}/accept")
async def accept_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("lawyer"))
):
    """Accept a case request"""
    try:
        # Find the request
        request = db.query(CaseRequest).filter(
            CaseRequest.id == request_id,
            CaseRequest.lawyer_id == current_user.id,
            CaseRequest.status == 'pending'
        ).first()
        
        if not request:
            raise HTTPException(status_code=404, detail="Request not found")
        
        # Update request status
        request.status = 'accepted'
        
        # Update case status
        case = db.query(ClientCase).filter(ClientCase.id == request.client_case_id).first()
        if case:
            case.status = 'accepted'
        
        # Create LawyerCase assignment if needed (optional based on your business logic)
        # You might want to create a LawyerCase record here to track the assignment
        
        db.commit()
        db.refresh(request)
        
        return {"success": True, "message": "Request accepted successfully"}
        
    except Exception as e:
        print(f"[ERROR] Error accepting request: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error accepting request: {str(e)}")

@router.post("/requests/{request_id}/decline")
async def decline_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("lawyer"))
):
    """Decline a case request"""
    try:
        # Find the request
        request = db.query(CaseRequest).filter(
            CaseRequest.id == request_id,
            CaseRequest.lawyer_id == current_user.id,
            CaseRequest.status == 'pending'
        ).first()
        
        if not request:
            raise HTTPException(status_code=404, detail="Request not found")
        
        # Update request status
        request.status = 'declined'
        
        # Update case status back to submitted (client can request other lawyers)
        case = db.query(ClientCase).filter(ClientCase.id == request.client_case_id).first()
        if case:
            case.status = 'submitted'
        
        db.commit()
        db.refresh(request)
        
        return {"success": True, "message": "Request declined successfully"}
        
    except Exception as e:
        print(f"[ERROR] Error declining request: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error declining request: {str(e)}")

@router.get("/{lawyer_id}/reviews")
async def get_lawyer_reviews(
    lawyer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get reviews for a specific lawyer"""
    try:
        reviews = db.query(Review).filter(Review.lawyer_id == lawyer_id).order_by(desc(Review.created_at)).all()
        
        # Calculate average rating
        average_rating = None
        if reviews:
            total_rating = sum(review.rating for review in reviews)
            average_rating = total_rating / len(reviews)
        
        # Format reviews
        formatted_reviews = []
        for review in reviews:
            client = db.query(User).filter(User.id == review.client_id).first()
            formatted_reviews.append({
                "id": review.id,
                "client_name": client.name if client else "Anonymous",
                "rating": review.rating,
                "comment": review.comment,
                "created_at": review.created_at.isoformat() if review.created_at else None
            })
        
        return {
            "average_rating": average_rating,
            "total_reviews": len(reviews),
            "reviews": formatted_reviews
        }
        
    except Exception as e:
        print(f"[ERROR] Error fetching lawyer reviews: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching reviews: {str(e)}")