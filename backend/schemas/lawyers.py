from pydantic import BaseModel
from typing import Optional, Dict, List
from datetime import datetime

class LawyerProfileUpdate(BaseModel):
    name: Optional[str] = None
    experience: Optional[int] = None
    location: Optional[str] = None
    profile_pic: Optional[str] = None
    specialization: Optional[str] = None

class LawyerStats(BaseModel):
    lawyer_id: int
    lawyer_name: str
    total_cases: int
    wins: int
    losses: int
    win_rate: float
    case_type_stats: Dict[str, Dict[str, int]]

class TopLawyer(BaseModel):
    id: int
    name: str
    experience: int
    location: Optional[str] = None
    profile_pic: Optional[str] = None
    specialization: Optional[str] = None
    win_rate: float
    total_cases: int
    case_type_win_rate: Optional[float] = None
    email: Optional[str] = None  # For hover details

    class Config:
        from_attributes = True

class LawyerDetailsResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    experience: Optional[int] = None
    specialization: Optional[str] = None
    profile_pic: Optional[str] = None
    win_rate: float
    total_cases: int
    case_type_win_rate: Dict[str, float]
    recent_cases: List[Dict]
    reviews: List[Dict]
    average_rating: Optional[float] = None

class LawyerRequestResponse(BaseModel):
    id: int
    client_case_id: int
    client_id: int
    status: str
    created_at: datetime
    client_name: str
    case_description: str

    class Config:
        from_attributes = True