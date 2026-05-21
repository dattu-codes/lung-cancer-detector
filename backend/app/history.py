import sqlite3
from datetime import datetime
from backend.app.config import DB_PATH

def init_db():
    """Initializes the SQLite database and creates the history table if it doesn't exist."""
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            session_id TEXT PRIMARY KEY,
            class_index INTEGER,
            class_name TEXT,
            status TEXT,
            confidence REAL,
            original_image_url TEXT,
            overlay_image_url TEXT,
            mask_image_url TEXT,
            tumor_area_px INTEGER,
            tumor_area_mm2 REAL,
            mean_intensity REAL,
            sphericity REAL,
            recommendation TEXT,
            timestamp TEXT
        )
    """)
    conn.commit()
    conn.close()

def add_session(session: dict):
    """Inserts a new session record into the database."""
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO sessions (
            session_id, class_index, class_name, status, confidence,
            original_image_url, overlay_image_url, mask_image_url,
            tumor_area_px, tumor_area_mm2, mean_intensity, sphericity,
            recommendation, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        session["session_id"],
        session["class_index"],
        session["class_name"],
        session["status"],
        session["confidence"],
        session["original_image_url"],
        session["overlay_image_url"],
        session["mask_image_url"],
        session["metrics"]["tumor_area_px"],
        session["metrics"]["tumor_area_mm2"],
        session["metrics"]["mean_intensity"],
        session["metrics"]["sphericity"],
        session["recommendation"],
        session["timestamp"]
    ))
    conn.commit()
    conn.close()

def get_history():
    """Retrieves all sessions ordered by timestamp descending."""
    conn = sqlite3.connect(str(DB_PATH))
    # Return records as dictionaries
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM sessions ORDER BY timestamp DESC")
    rows = cursor.fetchall()
    
    history = []
    for r in rows:
        history.append({
            "session_id": r["session_id"],
            "class_index": r["class_index"],
            "class_name": r["class_name"],
            "status": r["status"],
            "confidence": r["confidence"],
            "original_image_url": r["original_image_url"],
            "overlay_image_url": r["overlay_image_url"],
            "mask_image_url": r["mask_image_url"],
            "metrics": {
                "tumor_area_px": r["tumor_area_px"],
                "tumor_area_mm2": r["tumor_area_mm2"],
                "mean_intensity": r["mean_intensity"],
                "sphericity": r["sphericity"]
            },
            "recommendation": r["recommendation"],
            "timestamp": r["timestamp"]
        })
    conn.close()
    return history

def delete_session(session_id: str) -> bool:
    """Deletes a session record by its session_id."""
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    cursor.execute("DELETE FROM sessions WHERE session_id = ?", (session_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted
