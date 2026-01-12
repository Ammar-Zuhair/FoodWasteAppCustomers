@echo off
echo ========================================
echo   مزامنة وفتح Android Studio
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
call npx cap open android
if %errorlevel% neq 0 (
    echo ⚠️  فشل فتح Android Studio تلقائياً
    echo يمكنك فتحه يدوياً من: android\
    pause
    exit /b 1
)
echo ✅ تم فتح Android Studio
echo.

echo ========================================
echo   ✅ كل شيء جاهز!
echo ========================================
echo.
echo الآن في Android Studio:
echo 1. انتظر حتى يتم تحميل المشروع
echo 2. اضغط Build → Make Project
echo 3. اضغط Run → Run 'app'
echo.
pause



