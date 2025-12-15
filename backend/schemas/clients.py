from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime

class CaseSubmission(BaseModel):
    description: str

class CasePrediction(BaseModel):
    predicted_case_type: str
    predicted_win_probability: float
    predicted_duration_months: int
    classification_reason: Dict[str, List[str]]
    recommended_lawyers: List[dict]

class ClientCaseResponse(BaseModel):
    id: int
    description: str
    predicted_case_type: Optional[str] = None
    predicted_win_probability: Optional[float] = None
    predicted_duration_months: Optional[int] = None
    status: str = 'submitted'
    created_at: datetime

    class Config:
        from_attributes = True

class CaseRequestCreate(BaseModel):
    client_case_id: int
    lawyer_id: int

class CaseRequestResponse(BaseModel):
    id: int
    client_case_id: int
    lawyer_id: int
    client_id: int
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ReviewCreate(BaseModel):
    lawyer_id: int
    case_id: int
    rating: int
    comment: Optional[str] = None

class ReviewResponse(BaseModel):
    id: int
    client_id: int
    lawyer_id: int
    case_id: int
    rating: int
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True