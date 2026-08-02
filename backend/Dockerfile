# Use lightweight official Python image
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies required for OpenCV
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy strictly requirements to leverage Docker caching speeds
COPY requirements.txt .

# Install ML Python libraries
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend pipeline logic
COPY . .

# Expose API traffic port
EXPOSE 8000

# Boot Uvicorn binding to all network interfaces for container escape
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
