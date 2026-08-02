import json

notebook = {
    "cells": [
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "# Grouped Object Detection - Core Prototype\n",
                "As requested in `prd.md`, here we test the core logic:\n",
                "1. OpenCV contours to detect objects\n",
                "2. Extracting visual features (like average color)\n",
                "3. K-Means clustering with Silhouette Score to auto-detect `k`\n",
                "4. Drawing color-coded grouped bounding boxes"
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "import cv2\n",
                "import numpy as np\n",
                "import matplotlib.pyplot as plt\n",
                "from sklearn.cluster import KMeans\n",
                "from sklearn.metrics import silhouette_score\n",
                "import warnings\n",
                "warnings.filterwarnings('ignore')\n",
                "\n",
                "# Utility to show images in notebook\n",
                "def show_image(title, img):\n",
                "    plt.figure(figsize=(8, 6))\n",
                "    if len(img.shape) == 3:\n",
                "        plt.imshow(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))\n",
                "    else:\n",
                "        plt.imshow(img, cmap='gray')\n",
                "    plt.title(title)\n",
                "    plt.axis('off')\n",
                "    plt.show()"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 1. Object Detection\n",
                "We use classical CV (Edge detection + Contours) to find objects. We'll use the synthetic fruit image for testing."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "# Load the test image\n",
                "image_path = '../sample_images/synthetic_fruits.png'\n",
                "image = cv2.imread(image_path)\n",
                "\n",
                "if image is None:\n",
                "    print(f\"Warning: Image not found at {image_path}. Please check path.\")\n",
                "else:\n",
                "    # Convert to grayscale and blur\n",
                "    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)\n",
                "    # Invert since our objects are on white background\n",
                "    gray = cv2.bitwise_not(gray)\n",
                "    blurred = cv2.GaussianBlur(gray, (7, 7), 0)\n",
                "    \n",
                "    # Thresholding / Edges\n",
                "    _, thresh = cv2.threshold(blurred, 10, 255, cv2.THRESH_BINARY)\n",
                "    \n",
                "    # Finding contours\n",
                "    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)\n",
                "    \n",
                "    # Filter out tiny or huge contours\n",
                "    min_area = 100\n",
                "    max_area = (image.shape[0]*image.shape[1]) * 0.9\n",
                "    boxes = []\n",
                "    for c in contours:\n",
                "        area = cv2.contourArea(c)\n",
                "        if min_area < area < max_area:\n",
                "            x, y, w, h = cv2.boundingRect(c)\n",
                "            boxes.append((x, y, w, h))\n",
                "            \n",
                "    detect_img = image.copy()\n",
                "    for (x, y, w, h) in boxes:\n",
                "        cv2.rectangle(detect_img, (x, y), (x+w, y+h), (0, 0, 0), 2)\n",
                "        \n",
                "    print(f\"Detected {len(boxes)} objects\")\n",
                "    show_image(\"Detected Objects\", detect_img)"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 2. Feature Extraction (Lab Color Space)\n",
                "Instead of HSV, we use Lab color space. \"Lab\" is designed to approximate human vision, meaning the Euclidean distance between colours perfectly matches how we perceive them. This makes K-Means clustering significantly more accurate!"
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "if image is not None:\n",
                "    features = []\n",
                "    \n",
                "    for (x, y, w, h) in boxes:\n",
                "        crop_bgr = image[y:y+h, x:x+w]\n",
                "        # Convert BGR to Lab color space\n",
                "        crop_lab = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2Lab)\n",
                "        \n",
                "        # Mask out white background so only the foreground fruit color is averaged\n",
                "        mask = cv2.inRange(crop_bgr, np.array([0, 0, 0]), np.array([240, 240, 240]))\n",
                "        \n",
                "        mean_color_lab = cv2.mean(crop_lab, mask=mask)[:3]\n",
                "        features.append(mean_color_lab)\n",
                "        \n",
                "    features = np.array(features)\n",
                "    print(\"Extracted Features (Lab Space) SHAPE:\", features.shape)"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 3. K-Means with Silhouette Score (Auto-k)\n",
                "We loop over possible values of `k` and use the Silhouette Score to pick the best clustering."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "if image is not None and len(features) >= 2:\n",
                "    best_k = 2\n",
                "    best_score = -1\n",
                "    best_labels = None\n",
                "    best_kmeans = None\n",
                "    \n",
                "    max_k = min(len(features) - 1, 6)\n",
                "    \n",
                "    if max_k >= 2:\n",
                "        for k in range(2, max_k + 1):\n",
                "            kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)\n",
                "            labels = kmeans.fit_predict(features)\n",
                "            \n",
                "            # Ensure we didn't just end up with 1 cluster computationally\n",
                "            if len(np.unique(labels)) > 1:\n",
                "                score = silhouette_score(features, labels)\n",
                "                if score > best_score:\n",
                "                    best_score = score\n",
                "                    best_k = k\n",
                "                    best_labels = labels\n",
                "                    best_kmeans = kmeans\n",
                "                    \n",
                "        print(f\"=> Auto-selected optimal k = {best_k} (Silhouette Score: {best_score:.3f})\")\n",
                "    else:\n",
                "        print(\"Not enough objects to cluster. Grouping all into 1 cluster.\")\n",
                "        best_k = 1\n",
                "        best_labels = np.zeros(len(features), dtype=int)\n",
                "else:\n",
                "    print(\"No objects detected to cluster.\")"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 4. Draw Color-Coded Bounding Boxes\n",
                "Assign a color per cluster and visualize."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "if image is not None and len(boxes) > 0:\n",
                "    colors = [\n",
                "        (0, 255, 0),    # Green\n",
                "        (255, 0, 0),    # Blue\n",
                "        (0, 0, 255),    # Red\n",
                "        (0, 165, 255),  # Orange\n",
                "        (255, 0, 255)   # Purple\n",
                "    ]\n",
                "    final_img = image.copy()\n",
                "    \n",
                "    # Draw ONE big bounding box for EACH group (cluster)\n",
                "    unique_clusters = np.unique(best_labels)\n",
                "    for cluster_id in unique_clusters:\n",
                "        cluster_boxes = [boxes[i] for i in range(len(boxes)) if best_labels[i] == cluster_id]\n",
                "        \n",
                "        min_x = min(b[0] for b in cluster_boxes)\n",
                "        min_y = min(b[1] for b in cluster_boxes)\n",
                "        max_x = max(b[0] + b[2] for b in cluster_boxes)\n",
                "        max_y = max(b[1] + b[3] for b in cluster_boxes)\n",
                "        \n",
                "        color = colors[cluster_id % len(colors)]\n",
                "        \n",
                "        # Draw the single, grouped boundary box!\n",
                "        cv2.rectangle(final_img, (min_x, min_y), (max_x, max_y), color, 4)\n",
                "        \n",
                "        print(f\"Group {cluster_id} -> BGR Color: {color}\")\n",
                "        \n",
                "    show_image(\"Final Grouped Object Detection\", final_img)"
            ]
        }
    ],
    "metadata": {
        "kernelspec": {
            "display_name": "Python 3",
            "language": "python",
            "name": "python3"
        }
    },
    "nbformat": 4,
    "nbformat_minor": 4
}

with open('d:/machine learing project/ml/notebooks/prototype_kmeans.ipynb', 'w') as f:
    json.dump(notebook, f, indent=1)

print("Notebook generated.")
