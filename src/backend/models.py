from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False) # builder или client
    
    projects_as_builder = relationship("Project", foreign_keys="Project.builder_id", back_populates="builder")
    projects_as_client = relationship("Project", foreign_keys="Project.client_id", back_populates="client")

class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False) 
    material_budget = Column(Float, nullable=False) 
    invite_code = Column(String, unique=True, index=True) 
    status = Column(String, default="active") 
    
    builder_id = Column(Integer, ForeignKey("users.id"))
    client_id = Column(Integer, ForeignKey("users.id"), nullable=True) 
    created_at = Column(DateTime, default=datetime.utcnow)

    builder = relationship("User", foreign_keys=[builder_id], back_populates="projects_as_builder")
    client = relationship("User", foreign_keys=[client_id], back_populates="projects_as_client")