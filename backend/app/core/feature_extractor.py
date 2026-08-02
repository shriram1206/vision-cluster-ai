import cv2
import numpy as np
from typing import List, Tuple

def extract_features(image: np.ndarray, boxes: List[Tuple[int, int, int, int]]) -> np.ndarray:
    """Extracts Lab color features by tightly cropping the center of the YOLO object to avoid background."""
    features = []
    
    if len(boxes) == 0:
        return np.array(features)
        
    for (x, y, w, h) in boxes:
        # Messy backgrounds (like the dark shadow underneath a strawberry) can ruin the color average.
        # Since YOLO bounds the entire object, we only sample the central 50% of the item.
        cx = x + int(w * 0.25)
        cy = y + int(h * 0.25)
        cw = int(w * 0.5)
        ch = int(h * 0.5)
        
        crop_bgr = image[cy:cy+ch, cx:cx+cw]
        
        # Fallback if box is absurdly tiny
        if crop_bgr.size == 0:
            crop_bgr = image[y:y+h, x:x+w]
            
        crop_lab = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2Lab)
        
        # We no longer need the hardcoded white mask threshold because we aggressively cropped out the edges!
        mean_color_lab = cv2.mean(crop_lab)[:3]
        features.append(mean_color_lab)
        
    return np.array(features)
