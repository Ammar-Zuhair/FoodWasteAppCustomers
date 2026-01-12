# 🔧 حل مشاكل التطبيق

## ❌ خطأ: "Error sending OTP: Error: Not Found"

### السبب:
الـ endpoint `/api/v1/consumer/auth/send-otp` غير موجود أو الـ Backend غير مشغل.

### الحل:

#### 1. تأكد أن الـ Backend يعمل:
```bash
cd backend
uvicorn main:app --reload
```

يجب أن ترى:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```

#### 2. تحقق من الـ Endpoints:
افتح المتصفح واذهب إلى:
```
http://localhost:8000/docs
```

ابحث عن:
- `POST /api/v1/consumer/auth/send-otp`
- `POST /api/v1/consumer/auth/verify-otp`
- `POST /api/v1/consumer/auth/register`
- `POST /api/v1/consumer/auth/login`

#### 3. تحقق من API URL في التطبيق:
افتح `src/config/api.config.js` وتأكد من:
```javascript
export const API_CONFIG = {
  baseURL: 'http://192.168.8.184:8000',  // أو IP جهازك
  timeout: 30000,
};
```

#### 4. تحقق من CORS:
في `backend/main.py` يجب أن يكون CORS مفعّل:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r".*",  # للتطوير
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### 5. إعادة تشغيل الـ Backend:
إذا قمت بتعديل `consumer_auth.py`، يجب إعادة تشغيل الـ Backend:
```bash
# اضغط Ctrl+C لإيقاف الـ Backend
# ثم شغله مرة أخرى:
uvicorn main:app --reload
```

## 🔍 اختبار الـ Endpoints:

### اختبار إرسال OTP:
```bash
curl -X POST "http://localhost:8000/api/v1/consumer/auth/send-otp" \
  -H "Content-Type: application/json" \
  -d '{"phone_number": "967770000000"}'
```

### اختبار التحقق من OTP:
```bash
curl -X POST "http://localhost:8000/api/v1/consumer/auth/verify-otp" \
  -H "Content-Type: application/json" \
  -d '{"phone_number": "967770000000", "otp": "123456"}'
```

## 📱 مشاكل التطبيق:

### 1. لا يمكن الاتصال بالـ Backend:
- تأكد أن الـ Backend يعمل
- تأكد من IP address في `api.config.js`
- تأكد أن الجهاز/المحاكي على نفس الشبكة

### 2. OTP لا يصل:
- حالياً OTP يظهر في console الـ Backend
- افتح terminal الـ Backend وستجد OTP هناك
- للإنتاج: ربط WhatsApp API

### 3. خطأ CORS:
- تأكد من CORS settings في الـ Backend
- تأكد من `allow_origin_regex=r".*"` للتطوير

## ✅ التحقق من أن كل شيء يعمل:

1. **Backend يعمل:**
   ```bash
   curl http://localhost:8000/health/
   ```

2. **Endpoints موجودة:**
   ```bash
   curl http://localhost:8000/docs
   ```

3. **OTP يعمل:**
   - أرسل OTP من التطبيق
   - تحقق من console الـ Backend
   - يجب أن ترى: `📱 OTP for 967770000000: 123456`

## 🆘 إذا لم يعمل:

1. أعد تشغيل الـ Backend
2. أعد بناء التطبيق: `npm run build`
3. أعد المزامنة: `npx cap sync`
4. أعد بناء في Android Studio: Build → Rebuild Project

---

**آخر تحديث:** $(Get-Date)



