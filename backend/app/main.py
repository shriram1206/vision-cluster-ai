from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes_detect import router as detect_router

app = FastAPI(title="Grouped Object Detection API")

# Configure CORS so the React frontend can talk to it
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(detect_router, prefix="/api")

@app.get("/")
def health_check():
    return {"status": "Backend is running and ready for ML processing."}
