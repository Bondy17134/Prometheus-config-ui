# Backend Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install git for GitPython
RUN apt-get update && apt-get install -y \
    git \
    && rm -rf /var/lib/apt/lists/*

# Configure git to trust the mounted repository directory
RUN git config --global --add safe.directory /grafana-repo

# Copy requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port
EXPOSE 3000

# Run the application
CMD ["python", "run.py"]
