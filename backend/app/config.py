import os
from pathlib import Path

# Path resolutions
APP_DIR = Path(__file__).resolve().parent
BACKEND_DIR = APP_DIR.parent
ROOT_DIR = BACKEND_DIR.parent

STATIC_DIR = BACKEND_DIR / "static"
SAMPLES_DIR = STATIC_DIR / "samples"
MEDIA_DIR = STATIC_DIR / "media"
DB_PATH = BACKEND_DIR / "lung_cancer.db"

# Ensure directories exist
STATIC_DIR.mkdir(parents=True, exist_ok=True)
SAMPLES_DIR.mkdir(parents=True, exist_ok=True)
MEDIA_DIR.mkdir(parents=True, exist_ok=True)

# Application configs
THRESHOLD_CLASSIFIER = 0.5
THRESHOLD_SEGMENTATION = 0.5
