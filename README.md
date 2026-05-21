# PulmaShield: AI-Powered PACS Workstation for Lung Cancer Detection & Segmentation

PulmaShield is a professional, clinical-grade dark-mode radiology PACS (Picture Archiving and Communication System) workstation designed for real-time lung cancer detection and lesion segmentation on axial CT slices.

## Key Features

1. **Dual Inference Engine**:
   - **Production Mode**: Uses TensorFlow & Keras to run a VGG16 classifier (Normal vs 3 Cancer subtypes) and a U-Net segmenter (for pixel-level tumor contouring) if model weights are present in `/models`.
   - **Advanced Demo Mode**: Programmatically generates realistic lung CT scans and organic-shaped tumor masks (using Perlin-like mathematical noise models). Supports custom uploaded images, producing deterministic results based on the file hash.
2. **PACS Dual-Viewport Interface**:
   - **Viewport A**: Original high-resolution CT scan.
   - **Viewport B**: Grayscale CT scan with a glowing 45% translucent red tumor overlay and 2px-thick neon-rose perimeter boundary.
   - Fully synchronized mouse tracking crosshairs mirrored in real-time across both viewports.
   - Inter-viewport workspace zoom-in, zoom-out, and reset scale modifiers.
3. **Clinical Diagnostics Console**:
   - Classification diagnostics status (glowing red for Cancerous, green for Normal).
   - Numerical classification confidence meter.
   - Quantitative Analytics: Tumor pixel area, scaled metric area (mm²), mean Hounsfield unit density, and structural sphericity metrics.
   - Automatic clinician recommendation protocols.
4. **Session Registry (SQLite)**:
   - Full history log of analyzed scans, chronologically sorted.
   - Click to reload full diagnostics telemetry or delete specific scans.

---

## Directory Structure

```text
/lung-cancer-detector
├── /backend
│   ├── /app
│   │   ├── __init__.py
│   │   ├── main.py             # Server endpoints & startup
│   │   ├── history.py          # Local SQLite-based session storage
│   │   └── config.py           # Paths, thresholds, and configuration
│   ├── /static
│   │   └── /samples            # Curated CT scan images for demo mode
│   └── requirements.txt
├── /models
│   ├── __init__.py
│   ├── classifier.py           # Loads VGG16 model, pre-processes, runs classification
│   ├── segmenter.py            # Loads U-Net model, pre-processes, runs segmentation
│   └── demo_engine.py          # Dynamic tumor simulator for Demo Mode
├── /utils
│   ├── __init__.py
│   ├── image_utils.py          # Preprocessing & Postprocessing
│   └── seed_generator.py       # Helper for deterministic custom uploads in demo mode
├── /frontend
│   ├── /public
│   ├── /src
│   │   ├── /components
│   │   │   ├── Header.jsx
│   │   │   ├── UploadArea.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── HistoryTab.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   └── AboutPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
└── README.md
```

---

## Getting Started

### Prerequisites
- Docker & Docker Compose
- *OR* Python 3.9+ and Node.js v18+ for local non-containerized execution.

---

### Running with Docker (Recommended)

1. Build and start the containers from the project root:
   ```bash
   docker-compose up --build
   ```
2. Open your browser:
   - **Frontend PACS Workstation**: [http://localhost:3000](http://localhost:3000)
   - **FastAPI Backend Server**: [http://localhost:8000/docs](http://localhost:8000/docs) (Swagger API Docs)

---

### Running Locally without Docker

#### 1. Setup Backend
1. Create a Python virtual environment and activate it:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the FastAPI server using Uvicorn:
   ```bash
   uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
   ```

#### 2. Setup Frontend
1. Navigate to the `/frontend` directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch the Vite dev server:
   ```bash
   npm run dev
   ```
4. Access the workstation via [http://localhost:3000](http://localhost:3000).

---

## Model Activation (Production Mode)

To activate production mode with actual neural network weights:
1. Save your compiled TensorFlow/Keras weights in the `/models` folder:
   - Save the VGG16 classification model as: `models/lung_cancer_classifier.keras`
   - Save the U-Net segmentation model as: `models/lung_segmentation_model.keras`
2. Restart the backend container/server. The server will detect the model weights and swap the inference pipelines automatically.
