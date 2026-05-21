import hashlib
from PIL import Image

def get_image_hash(img: Image.Image) -> str:
    """Generates an MD5 hash representing the image's pixel content."""
    # Convert to RGB to ensure uniform representation
    rgb_img = img.convert("RGB")
    return hashlib.md5(rgb_img.tobytes()).hexdigest()

def get_seed_from_hash(hash_str: str) -> int:
    """Converts a hash string into a deterministic integer seed."""
    return int(hash_str[:8], 16)
