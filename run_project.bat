@echo off
echo ========================================================
echo  Personalised Cancer Treatment Machine Learning System
echo  Final Year B.E. Capstone Project - Manish Kumar
echo ========================================================
echo.
echo [1/2] Checking Python and dependencies...
python -m pip install -r requirements.txt
echo.
echo [2/2] Launching Fast ML API Backend & Web Interface...
start http://localhost:8000/docs
start index.html
python api_server.py
pause
