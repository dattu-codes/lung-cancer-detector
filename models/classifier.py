import os
import numpy as np
from PIL import Image
from pathlib import Path
import models.demo_engine as demo_engine

MODEL_PATH = Path(__file__).resolve().parent / "lung_cancer_classifier.keras"
HAS_MODEL = MODEL_PATH.exists()

model = None
if HAS_MODEL:
    try:
        import tensorflow as tf
        model = tf.keras.models.load_model(str(MODEL_PATH))
        print("[INFO] VGG16 Classifier loaded successfully.")
    except Exception as e:
        print(f"[WARNING] Failed to load classifier model: {e}. Falling back to Demo Mode.")
        HAS_MODEL = False

def predict_class(image: Image.Image, filename: str = None):
    """
    Classifies the lung CT scan image.
    If Keras weights are available, uses the VGG16 neural network.
    Otherwise, falls back to the demo engine.
    """
    if HAS_MODEL and model is not None:
        try:
            # Preprocess image to 224x224x3
            img_resized = image.convert("RGB").resize((224, 224))
            img_array = np.array(img_resized) / 255.0
            img_batch = np.expand_dims(img_array, axis=0)
            
            # Run model
            predictions = model.predict(img_batch)
            class_idx = int(np.argmax(predictions[0]))
            confidence = round(float(predictions[0][class_idx]) * 100.0, 1)
            
            class_map = {
                0: ("Adenocarcinoma", "Cancerous", "Urgent chest CT evaluation, tissue biopsy, and oncology consultation recommended."),
                1: ("Large Cell Carcinoma", "Cancerous", "Urgent staging with PET-CT and surgical oncology evaluation recommended."),
                2: ("Normal", "Normal", "No evidence of pulmonary mass. Routine screening recommended in 12 months."),
                3: ("Squamous Cell Carcinoma", "Cancerous", "Urgent bronchoscopy, contrast-enhanced chest CT, and thoracic surgery referral recommended.")
            }
            class_name, status, recommendation = class_map.get(class_idx, ("Unknown", "Unknown", "Refer to a clinical specialist."))
            return class_idx, class_name, status, confidence, recommendation
        except Exception as e:
            print(f"[ERROR] Classifier inference failed: {e}. Falling back to Demo Mode.")
            
    # Fallback to Demo Engine
    res = demo_engine.simulate_inference(image, filename)
    class_idx, class_name, status, confidence, _, _, _, recommendation = res
    return class_idx, class_name, status, confidence, recommendation
