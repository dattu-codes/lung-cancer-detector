import io
import uuid
from datetime import datetime
from typing import Optional
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import Image

# Import configurations & helpers
from backend.app.config import SAMPLES_DIR, MEDIA_DIR
import backend.app.history as history
import models.classifier as classifier
import models.segmenter as segmenter
from models.demo_engine import SAMPLE_METADATA, init_samples
from utils.image_utils import create_overlay

app = FastAPI(title="Lung Cancer PACS Server API", version="1.0.0")

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    """Initializes the database and pre-generates sample scans on server startup."""
    history.init_db()
    init_samples()
    print("[INFO] Database initialized and sample CT scans loaded.")

# --- API Endpoints ---

@app.get("/api/samples")
def get_samples():
    """Returns a list of pre-bundled sample scans with metadata."""
    return [
        {
            "filename": name,
            "class_name": meta["class_name"],
            "status": meta["status"],
            "confidence": meta["confidence"],
            "url": f"/api/images/{name}"
        }
        for name, meta in SAMPLE_METADATA.items()
    ]

@app.post("/api/predict")
async def predict(
    file: Optional[UploadFile] = File(None),
    sample_filename: Optional[str] = Form(None)
):
    """
    Analyzes a lung CT scan. Accepts either a file upload or a sample_filename.
    Performs classification and tumor segmentation, then saves results to SQLite history.
    """
    if not file and not sample_filename:
        raise HTTPException(status_code=400, detail="No file or sample_filename provided")
        
    try:
        if sample_filename:
            if sample_filename not in SAMPLE_METADATA:
                raise HTTPException(status_code=400, detail="Invalid sample filename")
            image_path = SAMPLES_DIR / sample_filename
            if not image_path.exists():
                init_samples()
            img = Image.open(image_path)
            filename = sample_filename
        else:
            contents = await file.read()
            img = Image.open(io.BytesIO(contents))
            filename = file.filename
            
        # Ensure image is in RGB for inference
        img_rgb = img.convert("RGB")
        
        # 1. Classification (VGG16 or Demo Engine)
        class_idx, class_name, status, confidence, recommendation = classifier.predict_class(img_rgb, filename)
        
        # 2. Segmentation (U-Net or Demo Engine)
        _, mask_img, metrics = segmenter.segment_tumor(img_rgb, filename)
        
        # 3. Create red overlay with glowing boundary
        overlay_img = create_overlay(img_rgb, mask_img)
        
        # Generate session identity
        session_id = str(uuid.uuid4())
        
        # Save processed files
        orig_file = f"original_{session_id}.png"
        mask_file = f"mask_{session_id}.png"
        overlay_file = f"overlay_{session_id}.png"
        
        img_rgb.save(MEDIA_DIR / orig_file, "PNG")
        mask_img.save(MEDIA_DIR / mask_file, "PNG")
        overlay_img.save(MEDIA_DIR / overlay_file, "PNG")
        
        # Session response dict
        session_data = {
            "session_id": session_id,
            "class_index": class_idx,
            "class_name": class_name,
            "status": status,
            "confidence": confidence,
            "original_image_url": f"/api/images/{orig_file}",
            "overlay_image_url": f"/api/images/{overlay_file}",
            "mask_image_url": f"/api/images/{mask_file}",
            "metrics": metrics,
            "recommendation": recommendation,
            "timestamp": datetime.utcnow().isoformat() + "Z"
        }
        
        # Record session in history database
        history.add_session(session_data)
        return session_data
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

@app.get("/api/history")
def get_history():
    """Retrieves session history from the database."""
    return history.get_history()

@app.delete("/api/history/{session_id}")
def delete_history_session(session_id: str):
    """Deletes a session from the history database."""
    deleted = history.delete_session(session_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"status": "success", "message": f"Session {session_id} deleted"}

@app.get("/api/images/{filename}")
def serve_image(filename: str):
    """Serves static original, mask, or overlay images."""
    if filename.startswith("sample_"):
        file_path = SAMPLES_DIR / filename
    else:
        file_path = MEDIA_DIR / filename
        
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Image not found")
        
    return FileResponse(file_path)
