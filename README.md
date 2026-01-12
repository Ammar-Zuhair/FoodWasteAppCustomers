# HSA Consumer App - تطبيق المستهلك

تطبيق موبايل للمستهلكين العاديين - صديقك الذكي لتقليل هدر الطعام

## 🎨 المميزات

- **تصميم جذاب وأنيق** بألوان دافئة ومختلفة عن تطبيق الشركة
- **عروض قريبة** من البقالات والمتاجر
- **مسح الباركود/QR Code** للتحقق من انتهاء الصلاحية
- **وصفات ذكية** مقترحة حسب المنتجات المتاحة
- **واجهة بسيطة** بدون تعقيدات في تسجيل الدخول
- **تعلم التفضيلات** وتقديم اقتراحات مخصصة

## 🚀 البدء السريع

### التثبيت

```bash
npm install
```

### التطوير

```bash
npm run dev
```

### البناء

```bash
npm run build
```

### إعداد Android

```bash
npm run cap:sync
npm run cap:open:android
```

## 📱 الصفحات

- **WelcomePage**: صفحة الترحيب
- **OnboardingPage**: إعداد الملف الشخصي الأولي
- **HomePage**: الصفحة الرئيسية مع العروض الساخنة
- **OffersPage**: جميع العروض القريبة
- **ScannerPage**: مسح الباركود/QR Code
- **RecipesPage**: وصفات مقترحة
- **ProfilePage**: الملف الشخصي والإحصائيات

## 🎨 الألوان

- **Primary**: Purple/Pink gradient (#FF5252, #E63946)
- **Accent**: Orange/Red gradient (#FF6B35, #E85D04)
- **Warm**: Pink gradient (#EC4899, #DB2777)
- **Gold**: Gold/Orange gradient (#F39C12, #E67E22)

## 📦 Dependencies

- React 19
- React Router DOM 7
- Vite 7
- Capacitor 7
- Tailwind CSS 4

## 🔧 التطوير المستقبلي

- [ ] إضافة مكتبة barcode scanner حقيقية
- [ ] ربط API مع Backend
- [ ] نظام التفضيلات والتعلم
- [ ] إشعارات Push
- [ ] وضع Offline
- [ ] نظام النقاط والمكافآت

## 📝 ملاحظات

- التطبيق يستخدم HTTP للاتصال بالـ Backend (للتطوير)
- يجب إضافة صلاحيات الكاميرا والموقع في AndroidManifest.xml
- حالياً يستخدم prompt كبديل لـ barcode scanner (سيتم إضافته لاحقاً)






