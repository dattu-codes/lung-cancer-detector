import numpy as np
from PIL import Image, ImageFilter

def create_overlay(original_img: Image.Image, mask_img: Image.Image) -> Image.Image:
    """
    Blends the binary mask image over the original grayscale CT scan.
    - Tumor region: 45% opacity translucent red overlay.
    - Border: 2px thick glowing neon-rose perimeter.
    """
    orig_rgb = original_img.convert("RGB")
    orig_np = np.array(orig_rgb)
    mask_np = np.array(mask_img.convert("L"))
    
    # Core variables
    red_color = np.array([239, 68, 68])       # Tailwind red-500 (RGB)
    neon_rose = np.array([244, 63, 94])       # Tailwind rose-500 (RGB)
    
    overlay_np = orig_np.copy()
    
    # 1. Blend translucent red inside mask
    mask_mask = mask_np > 127
    overlay_np[mask_mask] = (orig_np[mask_mask] * 0.55 + red_color * 0.45).astype(np.uint8)
    
    # 2. Find perimeter pixels (edge of mask)
    is_inside = mask_np > 127
    # Boundary is inside but has at least one neighbor outside
    is_edge = is_inside & ~(
        np.roll(is_inside, 1, axis=0) &
        np.roll(is_inside, -1, axis=0) &
        np.roll(is_inside, 1, axis=1) &
        np.roll(is_inside, -1, axis=1)
    )
    
    # Dilate boundary slightly (make it 2px thick for glowing effect)
    is_edge_thick = (
        is_edge | 
        np.roll(is_edge, 1, axis=0) | 
        np.roll(is_edge, -1, axis=0) | 
        np.roll(is_edge, 1, axis=1) | 
        np.roll(is_edge, -1, axis=1)
    )
    
    # Draw glowing boundary
    overlay_np[is_edge_thick] = neon_rose
    
    return Image.fromarray(overlay_np)
