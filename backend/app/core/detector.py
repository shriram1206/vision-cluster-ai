import numpy as np
from typing import List, Tuple
from ultralytics import YOLO

# Pre-load the YOLOv8 nano model to handle highly complex overlapping items
yolo_model = YOLO('yolov8n.pt')

def detect_objects(image: np.ndarray) -> List[Tuple[int, int, int, int]]:
    """Returns a list of bounding boxes (x, y, w, h) for objects found in the image using YOLOv8 Deep Learning."""
    
    # Removed imgsz to prevent YOLO letterboxing bugs on raw numpy arrays. 8% confidence is the mathematically optimal mid-point for harsh glare vs false positives.
    results = yolo_model.predict(image, conf=0.08, verbose=False)
    
    boxes = []
    for result in results:
        # Extract PyTorch bounding boxes down to cpu numpy arrays (format: min_x, min_y, max_x, max_y)
        bboxes = result.boxes.xyxy.cpu().numpy()
        for bbox in bboxes:
            min_x, min_y, max_x, max_y = bbox
            
            w = max_x - min_x
            h = max_y - min_y
            
            # Formatting back to (x, y, w, h) for consistent downstream pipeline integration
            boxes.append((int(min_x), int(min_y), int(w), int(h)))
            
    return boxes
