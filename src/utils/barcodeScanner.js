/**
 * Barcode Scanner Utility
 * يستخدم html5-qrcode لمسح الباركود والـ QR Code
 */
import { Html5Qrcode } from 'html5-qrcode';
import { Camera } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

let html5QrCode = null;
let isScanningActive = false;

/**
 * فحص صلاحيات الكاميرا
 */
export async function checkCameraPermission() {
  try {
    // على الويب (متصفح)، نستخدم navigator.permissions أو نفترض الإذن
    if (!Capacitor.isNativePlatform()) {
      return true; // سيطلب المتصفح الإذن عند الحاجة
    }
    const permission = await Camera.checkPermissions();
    return permission.camera === 'granted';
  } catch (error) {
    console.error('Error checking camera permission:', error);
    return false;
  }
}

/**
 * طلب صلاحيات الكاميرا
 */
export async function requestCameraPermission() {
  try {
    // على الويب
    if (!Capacitor.isNativePlatform()) {
      // سيطلب المتصفح الإذن تلقائياً عند بدء الكاميرا
      return true;
    }

    // على Native
    const permission = await Camera.requestPermissions({ permissions: ['camera'] });
    console.log('Camera permission result:', permission);
    return permission.camera === 'granted';
  } catch (error) {
    console.error('Error requesting camera permission:', error);
    // حاول المتابعة على أي حال - المتصفح قد يطلب الإذن بنفسه
    return true;
  }
}

/**
 * بدء مسح الباركود/QR Code
 * @param {string} elementId - معرف العنصر HTML الذي سيتم عرض الكاميرا فيه
 * @param {Function} onScanSuccess - دالة يتم استدعاؤها عند نجاح المسح
 * @param {Function} onScanError - دالة يتم استدعاؤها عند حدوث خطأ
 * @returns {Promise<Html5Qrcode>} كائن Html5Qrcode
 */
export async function startBarcodeScanner(elementId, onScanSuccess, onScanError) {
  try {
    console.log('Starting barcode scanner...');

    // التحقق من الصلاحيات (على Native فقط)
    if (Capacitor.isNativePlatform()) {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        throw new Error('لم يتم منح صلاحية الكاميرا. يرجى السماح للتطبيق بالوصول للكاميرا من الإعدادات.');
      }
    }

    // إيقاف أي مسح سابق
    if (html5QrCode && isScanningActive) {
      await stopScanning();
    }

    // التحقق من وجود العنصر
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('لم يتم العثور على عنصر الكاميرا. يرجى إعادة المحاولة.');
    }

    // إنشاء كائن Html5Qrcode
    html5QrCode = new Html5Qrcode(elementId);

    // التحقق من الكاميرات المتاحة
    try {
      const cameras = await Html5Qrcode.getCameras();
      console.log('Available cameras:', cameras);
      if (!cameras || cameras.length === 0) {
        throw new Error('لم يتم العثور على كاميرا. تأكد من أن جهازك يحتوي على كاميرا.');
      }
    } catch (camError) {
      console.warn('Could not get cameras list:', camError);
      // نتابع على أي حال - قد تعمل الكاميرا
    }

    // بدء المسح
    await html5QrCode.start(
      { facingMode: 'environment' }, // استخدام الكاميرا الخلفية
      {
        fps: 10, // عدد الإطارات في الثانية
        qrbox: { width: 250, height: 250 }, // حجم منطقة المسح
        aspectRatio: 1.0, // نسبة العرض إلى الارتفاع
      },
      (decodedText, decodedResult) => {
        // نجح المسح
        console.log('Scan success:', decodedText);
        onScanSuccess(decodedText, decodedResult);
      },
      (errorMessage) => {
        // خطأ في المسح (عادة ما يكون بسبب عدم وجود باركود في الإطار)
        if (onScanError) {
          onScanError(errorMessage);
        }
      }
    );

    console.log('Scanner started successfully');
    isScanningActive = true;
    return html5QrCode;
  } catch (error) {
    console.error('Error starting barcode scanner:', error);
    isScanningActive = false;

    // تحسين رسائل الخطأ
    let errorMessage = error.message || 'حدث خطأ أثناء فتح الكاميرا';

    if (error.message?.includes('NotAllowedError') || error.message?.includes('Permission denied')) {
      errorMessage = 'لم يتم منح صلاحية الكاميرا. يرجى السماح للتطبيق بالوصول للكاميرا.';
    } else if (error.message?.includes('NotFoundError') || error.message?.includes('Requested device not found')) {
      errorMessage = 'لم يتم العثور على كاميرا. تأكد من أن جهازك يحتوي على كاميرا.';
    } else if (error.message?.includes('NotReadableError') || error.message?.includes('Could not start video source')) {
      errorMessage = 'الكاميرا مستخدمة من تطبيق آخر. أغلق التطبيقات الأخرى وحاول مرة أخرى.';
    } else if (error.message?.includes('OverconstrainedError')) {
      errorMessage = 'لم يتم العثور على كاميرا خلفية. جرب استخدام الكاميرا الأمامية.';
    } else if (error.message?.includes('AbortError')) {
      errorMessage = 'تم إلغاء فتح الكاميرا. حاول مرة أخرى.';
    } else if (error.message?.includes('SecurityError')) {
      errorMessage = 'خطأ أمني. تأكد من أنك تستخدم التطبيق بشكل صحيح.';
    }

    throw new Error(errorMessage);
  }
}

/**
 * إيقاف المسح
 */
export async function stopScanning() {
  try {
    if (html5QrCode && isScanningActive) {
      await html5QrCode.stop();
      html5QrCode.clear();
      html5QrCode = null;
      isScanningActive = false;
    }
    return true;
  } catch (error) {
    console.error('Error stopping scanner:', error);
    html5QrCode = null;
    isScanningActive = false;
    return false;
  }
}

/**
 * التحقق من أن المسح نشط
 */
export function isScanning() {
  return isScanningActive;
}
