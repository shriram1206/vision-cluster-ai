import numpy as np
from app.core.clustering import cluster_objects

def test_clustering_auto_k_logic():
    """
    Test that the custom Silhouette Score mathematically splits vastly different color groups.
    We inject 3 intense RED matrices and 3 intense GREEN matrices.
    The output MUST compute an optimal_K of 2.
    """
    features = np.array([
        # Group 1 (Red Variants)
        [255, 10, 10], 
        [245, 15, 5], 
        [250, 5, 20],
        
        # Group 2 (Green Variants)
        [10, 255, 10], 
        [5, 245, 15], 
        [20, 250, 5]
    ], dtype=np.float32)
    
    optimal_k, labels = cluster_objects(features)
    
    assert optimal_k == 2, f"Failed: K-Means picked {optimal_k} instead of 2."
    assert len(labels) == 6, "Missing labels"
    assert len(np.unique(labels)) == 2, "Failed to isolate exactly 2 distinct labels."

def test_clustering_empty_features():
    """Test resilience against 0 objects"""
    features = np.array([])
    optimal_k, labels = cluster_objects(features)
    assert optimal_k == 0
    assert len(labels) == 0
