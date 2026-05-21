import os
import numpy as np
from PIL import Image
from pathlib import Path
import models.demo_engine as demo_engine

MODEL_PATH = Path(__file__).resolve().parent / "lung_segmentation_model.keras"
HAS_MODEL = MODEL_PATH.exists()

model = None
if HAS_MODEL:
    try:
        import tensorflow as tf
        model = tf.keras.models.load_model(str(MODEL_PATH))
        print("[INFO] U-Net Segmenter loaded successfully.")
    except Exception as e:
        print(f"[WARNING] Failed to load segmenter model: {e}. Falling back to Demo Mode.")
        HAS_MODEL = False

def segment_tumor(image: Image.Image, filename: str = None):
    """
    Segments the tumor in the lung CT scan.
    If Keras weights are available, uses the U-Net neural network.
    Otherwise, falls back to the demo engine.
    """
    if HAS_MODEL and model is not None:
        try:
            w, h = image.size
            img_resized = image.convert("RGB").resize((256, 256))
            img_array = np.array(img_resized) / 255.0
            img_batch = np.expand_dims(img_array, axis=0)
            
            # Inference
            pred_mask = model.predict(img_batch)[0]  # Shape: (256, 256, 1)
            pred_mask = (pred_mask > 0.5).astype(np.uint8) * 255
            
            # Resize back to original size
            mask_img = Image.fromarray(pred_mask[:, :, 0]).resize((w, h), Image.Resampling.NEAREST)
            
            # Calculate metrics
            metrics = demo_engine.calculate_metrics(mask_img, image, seed=123)
            return image, mask_img, metrics
        except Exception as e:
            print(f"[ERROR] Segmenter inference failed: {e}. Falling back to Demo Mode.")
            
    # Fallback to Demo Engine
    res = demo_engine.simulate_inference(image, filename)
    _, _, _, _, original_img, mask_img, metrics, _ = res
    return original_img, mask_img, metrics
