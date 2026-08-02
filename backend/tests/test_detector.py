import numpy as np
from app.core.detector import detect_objects

def test_detector_blank_image():
    """
    Validates that the YOLOv8 model gracefully handles empty/blank numpy arrays without crashing.
    """
    # Create a pure white 500x500 image matrix
    blank_image = np.ones((500, 500, 3), dtype=np.uint8) * 255
    
    boxes = detect_objects(blank_image)
    
    # YOLO should find exactly 0 objects
    assert isinstance(boxes, list), "Output should be a list"
    assert len(boxes) == 0, "YOLO falsely detected objects in a blank image"
