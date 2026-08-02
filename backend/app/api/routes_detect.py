from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
from app.models.schemas import DetectionResponse, GroupedBoundingBox
from app.core.detector import detect_objects
from app.core.feature_extractor import extract_features
from app.core.clustering import cluster_objects
from app.db.database import get_db, Base, engine
from app.db.models import DetectionRun, DetectedObject
import numpy as np
import cv2

# Initialize Database Schema mappings safely
Base.metadata.create_all(bind=engine)

router = APIRouter()

COLORS = [
    (0, 255, 0),    # Green
    (255, 0, 0),    # Blue
    (0, 0, 255),    # Red
    (0, 165, 255),  # Orange
    (255, 0, 255),  # Purple
    (255, 255, 0),  # Cyan
]

@router.post("/detect", response_model=DetectionResponse)
async def detect_grouped_objects(file: UploadFile = File(...), db: Session = Depends(get_db)):
        
    contents = await file.read()
    
    # Security Rule 1: Memory Cap (5MB max limit)
    MAX_SIZE = 5 * 1024 * 1024
    if len(contents) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 5MB.")
        
    # Security Rule 2: Magic Byte Verification (Preventing renamed .exe hacking attacks)
    # JPG hex starts with FF D8 FF | PNG hex starts with 89 50 4E 47
    is_jpg = contents.startswith(b'\xff\xd8\xff')
    is_png = contents.startswith(b'\x89PNG\r\n\x1a\n')
    
    if not (is_jpg or is_png):
        raise HTTPException(status_code=415, detail="Security Error: Invalid file format detected. Only pure JPG and PNG files are accepted.")
    
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if image is None:
        raise HTTPException(status_code=400, detail="Could not read image file.")
        
    boxes = detect_objects(image)
    if not boxes:
        return DetectionResponse(status="success", optimal_k=0, groups=[])
        
    features = extract_features(image, boxes)
    optimal_k, labels = cluster_objects(features)
    
    unique_clusters = np.unique(labels)
    groups = []
    
    for i in range(len(boxes)):
        cluster_id = int(labels[i])
        x, y, w, h = boxes[i]
        color = COLORS[cluster_id % len(COLORS)]
        
        groups.append(GroupedBoundingBox(
            cluster_id=cluster_id,
            color_bgr=color,
            min_x=int(x),
            min_y=int(y),
            max_x=int(x + w),
            max_y=int(y + h)
        ))
        
    # milestone 4: PERSISTENCE - Save the logic to the SQLAlchemy database
    db_run = DetectionRun(optimal_k=int(optimal_k), image_name=file.filename)
    db.add(db_run)
    db.commit()
    db.refresh(db_run)
    
    for g in groups:
        db_obj = DetectedObject(
            run_id=db_run.id,
            cluster_id=g.cluster_id,
            color_bgr=f"{g.color_bgr[0]},{g.color_bgr[1]},{g.color_bgr[2]}",
            min_x=g.min_x,
            min_y=g.min_y,
            max_x=g.max_x,
            max_y=g.max_y
        )
        db.add(db_obj)
    db.commit()
    
    return DetectionResponse(status="success", optimal_k=optimal_k, groups=groups)


@router.get("/history")
def get_history(db: Session = Depends(get_db)):
    """Fetches the past runs to fulfill FR9."""
    runs = db.query(DetectionRun).order_by(DetectionRun.created_at.desc()).all()
    history = []
    for run in runs:
        history.append({
            "id": run.id,
            "created_at": run.created_at,
            "image_name": run.image_name,
            "optimal_k": run.optimal_k,
            "objects_count": len(run.objects)
        })
    return history
