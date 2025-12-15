from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False)  # admin/lawyer/client
    experience = Column(Integer, default=0)
    location = Column(String(255))
    profile_pic = Column(String(500))
    specialization = Column(String(255))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    lawyer_cases = relationship("LawyerCase", back_populates="lawyer")
    client_cases = relationship("ClientCase", back_populates="client")
    sent_case_requests = relationship("CaseRequest", foreign_keys="CaseRequest.client_id", back_populates="client")
    received_case_requests = relationship("CaseRequest", foreign_keys="CaseRequest.lawyer_id", back_populates="lawyer")
    client_reviews = relationship("Review", foreign_keys="Review.client_id", back_populates="client")
    lawyer_reviews = relationship("Review", foreign_keys="Review.lawyer_id", back_populates="lawyer")

class LawyerCase(Base):
    __tablename__ = "lawyer_cases"
    
    id = Column(Integer, primary_key=True, index=True)
    lawyer_id = Column(Integer, ForeignKey("users.id"))
    case_type = Column(String(100), nullable=False)
    result = Column(String(50), nullable=False)  # win/loss
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    lawyer = relationship("User", back_populates="lawyer_cases")

class Verdict(Base):
    __tablename__ = "verdicts"
    
    id = Column(Integer, primary_key=True, index=True)
    case_title = Column(String(255), nullable=False)
    lawyer1_id = Column(Integer, ForeignKey("users.id"))
    lawyer2_id = Column(Integer, ForeignKey("users.id"))
    winner_id = Column(Integer, ForeignKey("users.id"))
    location = Column(String(255))
    case_type = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    lawyer1 = relationship("User", foreign_keys=[lawyer1_id])
    lawyer2 = relationship("User", foreign_keys=[lawyer2_id])
    winner = relationship("User", foreign_keys=[winner_id])

class ClientCase(Base):
    __tablename__ = "client_cases"
    
    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("users.id"))
    description = Column(Text, nullable=False)
    predicted_case_type = Column(String(100))
    predicted_win_probability = Column(Float)
    predicted_duration_months = Column(Integer)
    is_deleted = Column(Boolean, default=False, nullable=False)
    status = Column(String(50), default='submitted')  # submitted|pending|accepted|declined|completed
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    client = relationship("User", back_populates="client_cases")
    case_requests = relationship("CaseRequest", back_populates="client_case")
    reviews = relationship("Review", back_populates="case")

class CaseRequest(Base):
    __tablename__ = "case_requests"
    
    id = Column(Integer, primary_key=True, index=True)
    client_case_id = Column(Integer, ForeignKey("client_cases.id"), nullable=False)
    lawyer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    client_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String(50), default='pending')  # pending|accepted|declined
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    client_case = relationship("ClientCase", back_populates="case_requests")
    lawyer = relationship("User", foreign_keys=[lawyer_id], back_populates="received_case_requests")
    client = relationship("User", foreign_keys=[client_id], back_populates="sent_case_requests")

class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    lawyer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    case_id = Column(Integer, ForeignKey("client_cases.id"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1-5
    comment = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    client = relationship("User", foreign_keys=[client_id], back_populates="client_reviews")
    lawyer = relationship("User", foreign_keys=[lawyer_id], back_populates="lawyer_reviews")
    case = relationship("ClientCase", back_populates="reviews")