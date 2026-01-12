@echo off
chcp 65001 >nul
echo ========================================
echo   🚀 فتح Android Studio
echo ========================================
echo.

cd /d "%~dp0"

echo [1/3] بناء التطبيق...
call npm run build
if %errorlevel% neq 0 (
    echo ❌ فشل بناء التطبيق!
    pause
    exit /b 1
)
echo ✅ تم بناء التطبيق بنجاح
echo.

echo [2/3] مزامنة Capacitor...
call npx cap sync
if %errorlevel% neq 0 (
    echo ❌ فشلت المزامنة!
    pause
    exit /b 1
)
echo ✅ تمت المزامنة بنجاح
echo.

echo [3/3] فتح Android Studio...
echo.

REM محاولة فتح Android Studio
set STUDIO_PATH=
if exist "%LOCALAPPDATA%\Programs\Android\Android Studio\bin\studio64.exe" (
    set STUDIO_PATH=%LOCALAPPDATA%\Programs\Android\Android Studio\bin\studio64.exe
) else if exist "%ProgramFiles%\Android\Android Studio\bin\studio64.exe" (
    set STUDIO_PATH=%ProgramFiles%\Android\Android Studio\bin\studio64.exe
) else if exist "%ProgramFiles(x86)%\Android\Android Studio\bin\studio64.exe" (
    set STUDIO_PATH=%ProgramFiles(x86)%\Android\Android Studio\bin\studio64.exe
)

if defined STUDIO_PATH (
    echo ✅ تم العثور على Android Studio
    start "" "%STUDIO_PATH%" "%~dp0android"
    echo ✅ تم فتح Android Studio
) else (
    echo ⚠️  لم يتم العثور على Android Studio تلقائياً
    echo.
    echo يمكنك:
    echo 1. فتح Android Studio يدوياً
    echo 2. File → Open → اختر مجلد: android\
    echo.
    echo أو استخدم الأمر:
    call npx cap open android
)

echo.
echo ========================================
echo   ✅ كل شيء جاهز!
echo ========================================
echo.
echo 📱 في Android Studio:
echo    1. انتظر Gradle Sync
echo    2. Build → Make Project
echo    3. Run → Run 'app'
echo.
echo 📝 ملاحظات:
echo    - تأكد أن الـ Backend يعمل على: http://192.168.8.184:8000
echo    - OTP يظهر في console الـ Backend
echo.
pause



