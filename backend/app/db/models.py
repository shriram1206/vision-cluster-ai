from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class DetectionRun(Base):
    __tablename__ = "detection_runs"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    optimal_k = Column(Integer)
    image_name = Column(String)
    
    objects = relationship("DetectedObject", back_populates="run")

class DetectedObject(Base):
    __tablename__ = "detected_objects"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("detection_runs.id"))
    cluster_id = Column(Integer)
    color_bgr = Column(String) 
    min_x = Column(Integer)
    min_y = Column(Integer)
    max_x = Column(Integer)
    max_y = Column(Integer)

    run = relationship("DetectionRun", back_populates="objects")
