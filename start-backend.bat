@echo off
echo Starting Prometheus Config UI Backend...
cd backend
call venv\Scripts\activate
python run.py
