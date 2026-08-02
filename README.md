# Grouped Object Detection Pipeline

An unsupervised machine learning system that detects objects in any image and automatically groups them by visual similarity using K-Means clustering — without pre-labeled classes or manual configuration.

Upload an image → YOLOv8 detects every object → Lab color features are extracted → Silhouette Score auto-selects the optimal K → color-coded bounding boxes are rendered on a React canvas.

---

## How It Works

1. **Detection** — YOLOv8 Nano identifies all objects in the image, handling overlap and messy backgrounds.
2. **Feature Extraction** — Each detected object's central 50% crop is converted to Lab color space and averaged, ignoring edge noise.
3. **Auto-K Clustering** — A custom Silhouette Score loop with K-Bonus multiplier iterates K=2→6, selecting the mathematically optimal number of groups.
4. **Rendering** — The React frontend draws dynamically scaled bounding boxes on an HTML5 Canvas with a color-coded cluster legend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, TypeScript, HTML5 Canvas |
| Backend | Python, FastAPI, Uvicorn |
| ML/CV | YOLOv8 (Ultralytics), OpenCV, scikit-learn, NumPy |
| Database | SQLite, SQLAlchemy |
| Security | Magic byte validation, 5MB upload cap |
| DevOps | Docker, docker-compose |

---

## Quick Start

### Run Locally

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

### Run with Docker

```bash
docker-compose up --build
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

---

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── api/routes_detect.py      # /detect and /history endpoints
│   │   ├── core/
│   │   │   ├── detector.py           # YOLOv8 object detection
│   │   │   ├── feature_extractor.py  # Lab color feature vectors
│   │   │   └── clustering.py         # K-Means + auto-k selection
│   │   ├── models/schemas.py         # Pydantic response models
│   │   └── db/                       # SQLAlchemy persistence
│   ├── tests/                        # Pytest unit + API tests
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.tsx                   # Main dashboard layout
│   │   └── components/
│   │       ├── ResultCanvas.tsx      # Dynamic bounding box renderer
│   │       └── ClusterLegend.tsx     # Color-coded group legend
│   └── Dockerfile
├── ml/                               # Jupyter notebook prototypes
├── docker-compose.yml
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/detect` | Upload image → returns grouped bounding boxes |
| GET | `/api/history` | Retrieves past detection runs from SQLite |

---

## Key Engineering Decisions

- **YOLOv8 over classical CV** — Canny edge detection failed on overlapping objects and complex backgrounds. YOLOv8 Nano provides robust detection with minimal latency.
- **Lab color space** — RGB is perceptually non-uniform. Lab separates luminance from chrominance, producing more accurate color-based clusters.
- **K-Bonus multiplier** — Raw Silhouette Score biases toward K=2 (binary split). A small `k * 0.08` bonus encourages granular grouping when the data supports it.
- **Dynamic canvas scaling** — Bounding box line width and label text scale proportionally to image resolution, ensuring visibility on both 640px thumbnails and 4K photographs.
- **Magic byte security** — File type validated by reading binary hex headers (`FF D8 FF` for JPG, `89 50 4E 47` for PNG), not by trusting file extensions.

---

## Testing

```bash
cd backend
python -m pytest tests/ -v
```

Covers: clustering math validation, YOLOv8 blank image resilience, API happy/error paths.
