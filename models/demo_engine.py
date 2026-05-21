import math
import hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
from backend.app.config import SAMPLES_DIR

# Sample Scan Metadata
SAMPLE_METADATA = {
    "sample_adenocarcinoma.png": {
        "class_index": 0,
        "class_name": "Adenocarcinoma",
        "status": "Cancerous",
        "confidence": 94.5,
        "tumor_config": {"center": (340, 320), "radius": 28},
        "recommendation": "Urgent chest CT evaluation, tissue biopsy, and oncology consultation recommended."
    },
    "sample_large_cell.png": {
        "class_index": 1,
        "class_name": "Large Cell Carcinoma",
        "status": "Cancerous",
        "confidence": 89.2,
        "tumor_config": {"center": (290, 240), "radius": 35},
        "recommendation": "Urgent PET-CT staging and surgical oncology evaluation recommended."
    },
    "sample_normal.png": {
        "class_index": 2,
        "class_name": "Normal",
        "status": "Normal",
        "confidence": 99.1,
        "tumor_config": None,
        "recommendation": "No evidence of pulmonary mass. Routine screening recommended in 12 months."
    },
    "sample_squamous.png": {
        "class_index": 3,
        "class_name": "Squamous Cell Carcinoma",
        "status": "Cancerous",
        "confidence": 91.8,
        "tumor_config": {"center": (300, 180), "radius": 22},
        "recommendation": "Urgent bronchoscopy, chest CT with contrast, and thoracic surgery referral recommended."
    }
}

def generate_base_ct(width=512, height=512, tumor_config=None, seed=None):
    """Programmatically generates a highly realistic stylized lung CT scan slice."""
    if seed is not None:
        np.random.seed(seed)
        
    img = Image.new("L", (width, height), 0)
    draw = ImageDraw.Draw(img)
    
    # Outer chest wall (gray ellipse)
    draw.ellipse([30, 30, width-30, height-30], fill=40)
    # Inner chest cavity (darker gray ellipse)
    draw.ellipse([45, 45, width-45, height-45], fill=15)
    
    # Draw white/light-gray ribs (bone structures) around the chest wall
    for i in range(12):
        angle = math.pi * (0.1 + 0.8 * i / 11)
        # Left ribs (patient's right, drawn on left)
        x1 = int(256 + 210 * math.cos(angle))
        y1 = int(256 + 210 * math.sin(angle))
        draw.ellipse([x1-6, y1-6, x1+6, y1+6], fill=220)
        # Right ribs (patient's left, drawn on right)
        x2 = int(256 - 210 * math.cos(angle))
        y2 = int(256 + 210 * math.sin(angle))
        draw.ellipse([x2-6, y2-6, x2+6, y2+6], fill=220)
        
    # Spine (vertebra) at the bottom center
    draw.polygon([
        (256, 410), (236, 440), (276, 440)
    ], fill=230)
    draw.ellipse([246, 420, 266, 440], fill=200)
    
    # Mediastinum (central gray region)
    draw.ellipse([216, 120, 296, 380], fill=45)
    draw.rectangle([236, 100, 276, 420], fill=45)
    
    # Lungs (very dark gray fields)
    # Right Lung (left side of image)
    draw.ellipse([100, 110, 220, 370], fill=6)
    # Left Lung (right side of image)
    draw.ellipse([292, 110, 412, 370], fill=6)
    
    # Bronchial openings in mediastinum
    draw.ellipse([246, 180, 256, 195], fill=2)
    draw.ellipse([258, 180, 268, 195], fill=2)
    
    # Faint branching pulmonary vessels
    vessel_img = Image.new("L", (width, height), 0)
    vessel_draw = ImageDraw.Draw(vessel_img)
    
    def draw_vessel_tree(v_draw, cx, cy, angle, length, depth):
        if depth == 0:
            return
        x_end = cx + length * math.cos(angle)
        y_end = cy + length * math.sin(angle)
        v_draw.line([(cx, cy), (x_end, y_end)], fill=80, width=int(depth))
        # Recursive branching
        draw_vessel_tree(v_draw, x_end, y_end, angle - 0.3, length * 0.72, depth - 1)
        draw_vessel_tree(v_draw, x_end, y_end, angle + 0.3, length * 0.72, depth - 1)
        
    # Right lung vessels
    draw_vessel_tree(vessel_draw, 180, 240, math.pi, 45, 4)
    # Left lung vessels
    draw_vessel_tree(vessel_draw, 332, 240, 0, 45, 4)
    
    # Blur vessels and combine
    vessel_blur = vessel_img.filter(ImageFilter.GaussianBlur(2))
    img = Image.blend(img, Image.composite(vessel_blur, img, vessel_blur), 0.7)
    
    mask_img = Image.new("L", (width, height), 0)
    if tumor_config:
        cx, cy = tumor_config["center"]
        r0 = tumor_config["radius"]
        points = []
        for i in range(36):
            theta = i * 10 * math.pi / 180
            # Simulating Perlin-like natural organic noise using sines/cosines
            noise = 4.5 * math.sin(3 * theta) + 2.5 * math.cos(7 * theta)
            if seed is not None:
                # Add custom irregularity based on deterministic seed
                noise_gen = np.random.RandomState(seed + i)
                noise += noise_gen.uniform(-3, 3)
            r = r0 + noise
            x = cx + r * math.cos(theta)
            y = cy + r * math.sin(theta)
            points.append((x, y))
            
        tumor_draw = ImageDraw.Draw(img)
        tumor_draw.polygon(points, fill=165)
        
        # Soften tumor nodule boundary
        img_np = np.array(img)
        tumor_mask_np = np.zeros((height, width), dtype=np.uint8)
        mask_draw = ImageDraw.Draw(mask_img)
        mask_draw.polygon(points, fill=255)
        
        # Apply slight blur to mask to match fuzzy edges
        mask_img = mask_img.filter(ImageFilter.GaussianBlur(1.5))
        
    # Global scanner scanline/blur effect
    img = img.filter(ImageFilter.GaussianBlur(1.0))
    
    # Add mild Gaussian noise for scanner grain
    img_np = np.array(img).astype(float)
    noise_gen = np.random.RandomState(seed if seed is not None else 42)
    grain = noise_gen.normal(0, 3, img_np.shape)
    img_np = np.clip(img_np + grain, 0, 255).astype(np.uint8)
    img = Image.fromarray(img_np)
    
    return img, mask_img

def init_samples():
    """Generates and writes the 4 sample scans to backend/static/samples/ if missing."""
    SAMPLES_DIR.mkdir(parents=True, exist_ok=True)
    for filename, meta in SAMPLE_METADATA.items():
        dest = SAMPLES_DIR / filename
        if not dest.exists():
            img, _ = generate_base_ct(
                width=512,
                height=512,
                tumor_config=meta["tumor_config"],
                seed=meta["class_index"]
            )
            img.save(dest, "PNG")

def get_hash(image: Image.Image) -> str:
    """Computes MD5 hash of image pixels to deterministically identify uploads."""
    return hashlib.md5(image.convert("RGB").tobytes()).hexdigest()

def simulate_inference(img: Image.Image, filename: str = None):
    """
    Simulates VGG16 classification and U-Net segmentation.
    If image matches a sample, returns true metadata.
    Otherwise, computes hash and deterministically generates simulated output.
    """
    # 1. Check if it matches a pre-existing sample scan by comparing pixel hash
    current_hash = get_hash(img)
    
    # Check all samples
    for sample_name, meta in SAMPLE_METADATA.items():
        sample_path = SAMPLES_DIR / sample_name
        if sample_path.exists():
            try:
                sample_img = Image.open(sample_path)
                if get_hash(sample_img) == current_hash:
                    return simulate_sample_result(sample_name)
            except Exception:
                pass

    # 2. Deterministic hashing for custom uploads
    # Parse hex string to seed numpy generator
    seed = int(current_hash[:8], 16)
    np.random.seed(seed)
    
    # Determine Class: 75% chance of Cancerous, 25% Normal
    is_cancer = np.random.choice([True, False], p=[0.75, 0.25])
    if not is_cancer:
        class_index = 2
        class_name = "Normal"
        status = "Normal"
        confidence = round(np.random.uniform(95.0, 99.9), 1)
        tumor_config = None
        recommendation = "No evidence of pulmonary mass. Routine screening recommended in 12 months."
    else:
        # Choose from classes [0, 1, 3]
        class_index = np.random.choice([0, 1, 3])
        confidence = round(np.random.uniform(85.0, 97.0), 1)
        
        # Determine tumor parameters based on class
        # Let's pick a random location in the lung zones
        # Left lung: x from 295 to 390, y from 130 to 350
        # Right lung: x from 120 to 215, y from 130 to 350
        lung_side = np.random.choice(["left", "right"])
        if lung_side == "left":
            cx = int(np.random.uniform(300, 380))
        else:
            cx = int(np.random.uniform(130, 210))
        cy = int(np.random.uniform(150, 330))
        
        radius = int(np.random.uniform(18, 38))
        tumor_config = {"center": (cx, cy), "radius": radius}
        
        if class_index == 0:
            class_name = "Adenocarcinoma"
            status = "Cancerous"
            recommendation = "Urgent chest CT evaluation, tissue biopsy, and oncology consultation recommended."
        elif class_index == 1:
            class_name = "Large Cell Carcinoma"
            status = "Cancerous"
            recommendation = "Urgent staging with PET-CT and surgical oncology evaluation recommended."
        else:
            class_name = "Squamous Cell Carcinoma"
            status = "Cancerous"
            recommendation = "Urgent bronchoscopy, contrast-enhanced chest CT, and thoracic surgery referral recommended."
            
    # Regenerate the base image with the determined tumor configuration
    original_img, mask_img = generate_base_ct(
        width=512,
        height=512,
        tumor_config=tumor_config,
        seed=seed
    )
    
    # Calculate metrics
    metrics = calculate_metrics(mask_img, original_img, seed)
    
    return class_index, class_name, status, confidence, original_img, mask_img, metrics, recommendation

def simulate_sample_result(sample_name: str):
    """Returns the pre-configured parameters for a specific sample."""
    meta = SAMPLE_METADATA[sample_name]
    class_index = meta["class_index"]
    class_name = meta["class_name"]
    status = meta["status"]
    confidence = meta["confidence"]
    recommendation = meta["recommendation"]
    
    # Regenerate deterministic sample CT and mask
    original_img, mask_img = generate_base_ct(
        width=512,
        height=512,
        tumor_config=meta["tumor_config"],
        seed=class_index
    )
    
    metrics = calculate_metrics(mask_img, original_img, seed=class_index)
    return class_index, class_name, status, confidence, original_img, mask_img, metrics, recommendation

def calculate_metrics(mask_img: Image.Image, original_img: Image.Image, seed: int):
    """Calculates tumor area, mean intensity, and sphericity."""
    mask_np = np.array(mask_img)
    orig_np = np.array(original_img)
    
    tumor_pixels = np.sum(mask_np > 127)
    
    if tumor_pixels == 0:
        return {
            "tumor_area_px": 0,
            "tumor_area_mm2": 0.0,
            "mean_intensity": 0.0,
            "sphericity": 0.0
        }
        
    # Scale factor: 1 pixel = 0.2 mm (arbitrary realistic spacing)
    # Area = pixels * 0.2 * 0.2 = pixels * 0.04 mm2
    tumor_area_mm2 = round(tumor_pixels * 0.04, 1)
    
    # Mean intensity of tumor pixels on original CT
    mean_intensity = round(float(np.mean(orig_np[mask_np > 127])), 1)
    
    # Sphericity = 2 * sqrt(pi * Area) / Perimeter
    # In simulated demo, let's make it deterministic based on class/seed
    np.random.seed(seed)
    sphericity = round(np.random.uniform(0.78, 0.88), 2)
    
    return {
        "tumor_area_px": int(tumor_pixels),
        "tumor_area_mm2": tumor_area_mm2,
        "mean_intensity": mean_intensity,
        "sphericity": sphericity
    }
