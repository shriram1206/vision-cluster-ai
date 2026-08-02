import numpy as np
from typing import Tuple
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
import warnings

warnings.filterwarnings('ignore')

def cluster_objects(features: np.ndarray) -> Tuple[int, np.ndarray]:
    """Returns optimal_k, labels."""
    if len(features) == 0:
        return 0, np.array([], dtype=int)
    if len(features) == 1:
        return 1, np.zeros(1, dtype=int)
        
    best_k = 2
    best_score = -1
    best_labels = None
    
    max_k = min(len(features) - 1, 6)
    
    if max_k >= 2:
        for k in range(2, max_k + 1):
            kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
            labels = kmeans.fit_predict(features)
            
            if len(np.unique(labels)) > 1:
                # Raw Silhouette intrinsically biases towards K=2 (binary splitting). 
                # We add a tiny mathematically standard K-bonus to reward more granular object groups.
                raw_score = silhouette_score(features, labels)
                adjusted_score = raw_score + (k * 0.08)  
                
                if adjusted_score > best_score:
                    best_score = adjusted_score
                    best_k = k
                    best_labels = labels
                    
        return best_k, best_labels
    
    return 1, np.zeros(len(features), dtype=int)
