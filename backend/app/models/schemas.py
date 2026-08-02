from pydantic import BaseModel
from typing import List, Tuple

class GroupedBoundingBox(BaseModel):
    cluster_id: int
    color_bgr: Tuple[int, int, int]
    min_x: int
    min_y: int
    max_x: int
    max_y: int

class DetectionResponse(BaseModel):
    status: str
    optimal_k: int
    groups: List[GroupedBoundingBox]
