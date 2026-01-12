# قائمة الأشياء الناقصة في تطبيق المستهلك (App_Android_Customers)

## 🔴 1. API Endpoints في الـ Backend (مفقودة بالكامل)

### ملفات API المفقودة:
- ❌ `backend/api/consumer.py` - **غير موجود**
- ❌ `backend/api/consumer_auth.py` - **غير موجود**

### الـ Endpoints المطلوبة:

#### Authentication Endpoints:
- ❌ `POST /api/v1/consumer/auth/send-otp` - إرسال OTP
- ❌ `POST /api/v1/consumer/auth/verify-otp` - التحقق من OTP
- ❌ `POST /api/v1/consumer/auth/register` - تسجيل حساب جديد
- ❌ `POST /api/v1/consumer/auth/login` - تسجيل الدخول
- ❌ `POST /api/v1/consumer/auth/logout` - تسجيل الخروج
- ❌ `POST /api/v1/consumer/auth/refresh-token` - تحديث Token

#### Consumer Profile Endpoints:
- ❌ `GET /api/v1/consumer/profile` - جلب الملف الشخصي
- ❌ `PUT /api/v1/consumer/profile` - تحديث الملف الشخصي
- ❌ `GET /api/v1/consumer/stats` - الإحصائيات (نقاط، وفرت، CO2)

#### Offers & Marketplace Endpoints:
- ❌ `GET /api/v1/consumer/offers` - جلب العروض القريبة
- ❌ `GET /api/v1/consumer/offers/{id}` - تفاصيل عرض
- ❌ `GET /api/v1/consumer/supermarkets` - قائمة السوبر ماركت
- ❌ `GET /api/v1/consumer/supermarkets/{id}` - تفاصيل سوبر ماركت
- ❌ `GET /api/v1/consumer/supermarkets/{id}/offers` - عروض سوبر ماركت محدد

#### Product Endpoints:
- ❌ `GET /api/v1/consumer/products/{id}` - تفاصيل منتج
- ❌ `POST /api/v1/consumer/scan` - مسح الباركود
- ❌ `GET /api/v1/consumer/products/search` - البحث عن منتجات

#### Recipes Endpoints:
- ❌ `GET /api/v1/consumer/recipes` - جلب الوصفات
- ❌ `POST /api/v1/consumer/recipes/suggest` - اقتراح وصفات حسب المنتجات
- ❌ `GET /api/v1/consumer/recipes/{id}` - تفاصيل وصفة

#### Favorites & Cart Endpoints:
- ❌ `GET /api/v1/consumer/favorites` - المفضلة
- ❌ `POST /api/v1/consumer/favorites` - إضافة للمفضلة
- ❌ `DELETE /api/v1/consumer/favorites/{id}` - حذف من المفضلة
- ❌ `GET /api/v1/consumer/cart` - سلة التسوق
- ❌ `POST /api/v1/consumer/cart/items` - إضافة للسلة
- ❌ `PUT /api/v1/consumer/cart/items/{id}` - تحديث الكمية
- ❌ `DELETE /api/v1/consumer/cart/items/{id}` - حذف من السلة

#### Preferences Endpoints:
- ❌ `GET /api/v1/consumer/preferences` - جلب التفضيلات
- ❌ `PUT /api/v1/consumer/preferences` - تحديث التفضيلات

---

## 🟠 2. ميزات التطبيق الناقصة

### 2.1. Barcode Scanner (ماسح الباركود)
- ❌ مكتبة Barcode Scanner حقيقية (حالياً يستخدم `prompt`)
- ❌ تكامل مع Capacitor Camera API
- ❌ معالجة QR Code
- ❌ معالجة أخطاء المسح
- ❌ UI للماسح الضوئي

**الملفات المتأثرة:**
- `src/utils/barcodeScanner.js` - يحتوي على TODO
- `src/pages/ScannerPage.jsx` - يستخدم بيانات وهمية

### 2.2. ربط API الحقيقي
- ❌ جميع استدعاءات API تستخدم بيانات وهمية (mock data)
- ❌ معالجة الأخطاء (Error Handling)
- ❌ Loading States
- ❌ Retry Logic
- ❌ Offline Support

**الملفات المتأثرة:**
- `src/pages/HomePage.jsx` - عروض وهمية
- `src/pages/OffersPage.jsx` - سوبر ماركت وهمية
- `src/pages/RecipesPage.jsx` - وصفات وهمية
- `src/components/offers/OfferCard.jsx` - بيانات وهمية
- `src/utils/api/consumer.js` - لا يستخدم Authorization headers

### 2.3. Authentication Headers
- ❌ جميع استدعاءات API لا ترسل Authorization token
- ❌ Token refresh mechanism
- ❌ Auto-logout عند انتهاء Token

**الملفات المتأثرة:**
- `src/utils/api/consumer.js` - لا يضيف Authorization header
- `src/utils/api/auth.js` - لا يستخدم `getAuthHeaders()` في جميع الاستدعاءات

### 2.4. Location Services
- ❌ حفظ الموقع في الـ Backend
- ❌ تحديث الموقع تلقائياً
- ❌ حساب المسافات الحقيقية
- ❌ Geofencing للعروض القريبة

### 2.5. Notifications
- ❌ Push Notifications
- ❌ Local Notifications
- ❌ إشعارات العروض الجديدة
- ❌ إشعارات انتهاء الصلاحية

**الملفات المطلوبة:**
- ❌ `src/utils/notifications.js`
- ❌ تكامل مع `@capacitor/local-notifications`

### 2.6. Search Functionality
- ❌ البحث الفعلي في المنتجات
- ❌ حفظ سجل البحث
- ❌ اقتراحات البحث (Search Suggestions)
- ❌ فلترة النتائج

**الملفات المتأثرة:**
- `src/pages/HomePage.jsx` - حقل البحث غير فعال
- `src/pages/OffersPage.jsx` - البحث غير مرتبط بـ API

### 2.7. Cart & Checkout
- ❌ صفحة سلة التسوق
- ❌ صفحة الدفع (Checkout)
- ❌ إدارة الكميات
- ❌ حساب الإجمالي

**الملفات المطلوبة:**
- ❌ `src/pages/CartPage.jsx`
- ❌ `src/pages/CheckoutPage.jsx`
- ❌ `src/components/cart/CartItem.jsx`

### 2.8. Favorites
- ❌ صفحة المفضلة
- ❌ إضافة/حذف من المفضلة
- ❌ مزامنة مع الـ Backend

**الملفات المطلوبة:**
- ❌ `src/pages/FavoritesPage.jsx`

### 2.9. Orders History
- ❌ صفحة تاريخ الطلبات
- ❌ تفاصيل الطلب
- ❌ تتبع الطلب

**الملفات المطلوبة:**
- ❌ `src/pages/OrdersPage.jsx`
- ❌ `src/pages/OrderDetailsPage.jsx`

### 2.10. Product Reviews
- ❌ عرض التقييمات
- ❌ إضافة تقييم
- ❌ تصفية حسب التقييم

---

## 🟡 3. تحسينات UX/UI

### 3.1. Loading States
- ❌ Skeleton Loaders
- ❌ Loading Spinners
- ❌ Progress Indicators

### 3.2. Error Handling UI
- ❌ Error Messages
- ❌ Empty States
- ❌ Retry Buttons
- ❌ Network Error Handling

### 3.3. Pull to Refresh
- ❌ تحديث البيانات بالسحب للأسفل
- ❌ Infinite Scroll

### 3.4. Image Handling
- ❌ عرض صور المنتجات الحقيقية
- ❌ Image Placeholders
- ❌ Image Caching
- ❌ Lazy Loading

### 3.5. Animations
- ❌ Transitions بين الصفحات
- ❌ Loading Animations
- ❌ Micro-interactions

---

## 🟢 4. تحسينات الأداء

### 4.1. Caching
- ❌ Cache للعروض
- ❌ Cache للصور
- ❌ Cache للوصفات
- ❌ Service Worker للـ Offline

### 4.2. Optimization
- ❌ Code Splitting
- ❌ Lazy Loading للصفحات
- ❌ Image Optimization
- ❌ Bundle Size Optimization

### 4.3. State Management
- ❌ Context API للعروض
- ❌ Context API للسلة
- ❌ Context API للمفضلة
- ❌ أو استخدام Redux/Zustand

---

## 🔵 5. الأمان والصلاحيات

### 5.1. Security
- ❌ HTTPS Enforcement
- ❌ Token Storage Security
- ❌ Biometric Authentication
- ❌ Secure Storage

### 5.2. Permissions
- ❌ Camera Permissions Handling
- ❌ Location Permissions Handling
- ❌ Notification Permissions

---

## 🟣 6. Testing

### 6.1. Unit Tests
- ❌ Tests للمكونات
- ❌ Tests للـ Utils
- ❌ Tests للـ API Calls

### 6.2. Integration Tests
- ❌ Tests لتدفق المستخدم
- ❌ Tests للـ API Integration

### 6.3. E2E Tests
- ❌ Tests باستخدام Cypress/Playwright

---

## 🟤 7. Documentation

### 7.1. Code Documentation
- ❌ JSDoc Comments
- ❌ README للمكونات
- ❌ API Documentation

### 7.2. User Documentation
- ❌ دليل المستخدم
- ❌ FAQ
- ❌ Tutorial/Onboarding

---

## 📱 8. Android Specific

### 8.1. Permissions
- ❌ `AndroidManifest.xml` - صلاحيات الكاميرا
- ❌ `AndroidManifest.xml` - صلاحيات الموقع
- ❌ `AndroidManifest.xml` - صلاحيات الإنترنت

### 8.2. Native Features
- ❌ Deep Linking
- ❌ Share Functionality
- ❌ App Shortcuts

---

## 🔧 9. Configuration

### 9.1. Environment Variables
- ❌ `.env` file
- ❌ Different configs for dev/prod
- ❌ API URL Configuration

### 9.2. Build Configuration
- ❌ Production Build Optimization
- ❌ APK Signing
- ❌ Version Management

---

## 📊 10. Analytics & Monitoring

### 10.1. Analytics
- ❌ User Analytics
- ❌ Event Tracking
- ❌ Crash Reporting

### 10.2. Monitoring
- ❌ Error Tracking (Sentry)
- ❌ Performance Monitoring
- ❌ API Monitoring

---

## ✅ الأولويات (Priority)

### 🔴 Critical (يجب إكمالها أولاً):
1. **API Endpoints في الـ Backend** - بدونها التطبيق لا يعمل
2. **ربط API الحقيقي** - استبدال البيانات الوهمية
3. **Authentication Headers** - الأمان الأساسي
4. **Barcode Scanner** - ميزة أساسية

### 🟠 High (مهمة جداً):
5. **Location Services** - للعروض القريبة
6. **Search Functionality** - ميزة أساسية
7. **Cart & Checkout** - لإكمال عملية الشراء
8. **Error Handling** - تجربة مستخدم أفضل

### 🟡 Medium (مهمة):
9. **Notifications** - لإشعارات العروض
10. **Favorites** - ميزة مفيدة
11. **Orders History** - لتتبع الطلبات
12. **Loading States** - UX أفضل

### 🟢 Low (تحسينات):
13. **Animations** - تجربة أجمل
14. **Caching** - أداء أفضل
15. **Testing** - جودة الكود
16. **Documentation** - سهولة الصيانة

---

## 📝 ملاحظات إضافية

- جميع الملفات في `src/utils/api/` تحتاج إلى إضافة Authorization headers
- جميع الصفحات تحتاج إلى Error Boundaries
- يحتاج التطبيق إلى State Management أفضل (Context API أو Redux)
- يحتاج إلى Offline Support كامل
- يحتاج إلى Internationalization (i18n) كامل للغة الإنجليزية

---

**تاريخ الإنشاء:** $(date)
**آخر تحديث:** $(date)




