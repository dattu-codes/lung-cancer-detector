FROM python:3.9-slim

WORKDIR /app

# Install basic diagnostic tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy directories
COPY backend/ ./backend/
COPY models/ ./models/
COPY utils/ ./utils/

# Expose ports and set execution environment paths
EXPOSE 8000
ENV PYTHONPATH=/app

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
