from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class VerdictUpload(BaseModel):
    case_title: str
    lawyer1_id: int
    lawyer2_id: int
    winner_id: int
    location: Optional[str] = None
    case_type: Optional[str] = None

class VerdictResponse(BaseModel):
    id: int
    case_title: str
    lawyer1_id: int
    lawyer2_id: int
    winner_id: int
    location: Optional[str] = None
    case_type: Optional[str] = None
    created_at: datetime
    lawyer1_name: Optional[str] = None
    lawyer2_name: Optional[str] = None
    winner_name: Optional[str] = None

    class Config:
        from_attributes = True