@echo off
echo ========================================
echo Direct Deployment to netmon.2gen.com.au
echo ========================================
echo.

echo [1/3] Creating deployment package...
tar -czf "%TEMP%\prometheus-config-ui.tar.gz" --exclude=node_modules --exclude=.git --exclude=dist --exclude=build --exclude=__pycache__ --exclude=*.pyc --exclude=.env backend frontend docker-compose.yml

if not exist "%TEMP%\prometheus-config-ui.tar.gz" (
    echo ERROR: Failed to create package
    pause
    exit /b 1
)

echo Package created successfully
echo.

echo [2/3] Uploading to server...
scp "%TEMP%\prometheus-config-ui.tar.gz" admin@13.238.54.224:/tmp/

if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to upload to server
    del "%TEMP%\prometheus-config-ui.tar.gz"
    pause
    exit /b 1
)

echo Upload complete
echo.

echo [3/3] Deploying on server...
ssh admin@13.238.54.224 "cd /home/admin && rm -rf prometheus-config-ui && mkdir prometheus-config-ui && cd prometheus-config-ui && tar -xzf /tmp/prometheus-config-ui.tar.gz && rm /tmp/prometheus-config-ui.tar.gz && export GIT_REPO_PATH=/home/admin/Grafana && sudo -E docker-compose up -d --build && echo '' && echo 'Checking containers:' && sudo docker ps | grep prometheus-ui"

del "%TEMP%\prometheus-config-ui.tar.gz"

echo.
echo ========================================
echo Deployment Complete!
echo ========================================
echo.
echo Application should be available at:
echo   Frontend: http://netmon.2gen.com.au
echo   Backend:  http://netmon.2gen.com.au:4000/api
echo.
pause
