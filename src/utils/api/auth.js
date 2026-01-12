/**
 * Authentication API Service - نظام المصادقة
 */
import { API_CONFIG } from '../../config/api.config.js';

const BASE_URL = `${API_CONFIG.baseURL}/api/v1/consumer/auth`;

/**
 * إرسال OTP عبر الواتساب
 */
export async function sendOTP(phoneNumber) {
  try {
    const response = await fetch(`${BASE_URL}/send-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phone_number: phoneNumber }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'فشل إرسال رمز التحقق');
    }

    return await response.json();
  } catch (error) {
    console.error('Error sending OTP:', error);
    throw error;
  }
}

/**
 * التحقق من OTP
 */
export async function verifyOTP(phoneNumber, otp) {
  try {
    const response = await fetch(`${BASE_URL}/verify-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone_number: phoneNumber,
        otp: otp
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'رمز التحقق غير صحيح');
    }

    return await response.json();
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
}

/**
 * إنشاء حساب جديد
 */
export async function register(phoneNumber, name, password, otp, location = null, accountType = 'customer', additionalData = {}) {
  try {
    const response = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone_number: phoneNumber,
        name: name,
        password: password,
        otp: otp,
        location: location,
        account_type: accountType,
        ...additionalData
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'فشل إنشاء الحساب');
    }

    const data = await response.json();

    // حفظ Token وبيانات المستخدم بنفس المفاتيح المستخدمة في AuthContext
    if (data.access_token) {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user_data', JSON.stringify(data.user || { name: name, phone: phoneNumber }));
      localStorage.setItem('account_type', accountType);
      localStorage.setItem('consumer_profile', JSON.stringify(data.user));
      localStorage.setItem('consumer_onboarded', 'true');
      // للمالك، الـ onboarding يجب أن يتم لاحقاً
      if (accountType === 'supermarket_owner') {
        localStorage.setItem('onboarding_completed', 'false');
      } else {
        localStorage.setItem('onboarding_completed', 'true');
      }
    }

    return data;
  } catch (error) {
    console.error('Error registering:', error);
    throw error;
  }
}

/**
 * تسجيل الدخول
 */
export async function login(phoneNumber, password) {
  try {
    const response = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone_number: phoneNumber,
        password: password,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'رقم الهاتف أو كلمة المرور غير صحيحة');
    }

    const data = await response.json();

    // حفظ Token وبيانات المستخدم
    if (data.access_token) {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('consumer_profile', JSON.stringify(data.user));
      localStorage.setItem('consumer_onboarded', 'true');

      // حفظ بيانات المستخدم ونوع الحساب للـ AuthContext
      localStorage.setItem('user_data', JSON.stringify(data.user));
      const accountType = data.user?.account_type || data.account_type || 'customer';
      localStorage.setItem('account_type', accountType);

      // حالة الـ onboarding
      const onboardingCompleted = data.user?.onboarding_completed || false;
      localStorage.setItem('onboarding_completed', String(onboardingCompleted));
    }

    return data;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
}

/**
 * تسجيل الخروج
 */
export function logout() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('consumer_profile');
  localStorage.removeItem('consumer_onboarded');
}

/**
 * التحقق من انتهاء صلاحية الـ Token محلياً
 */
export function isTokenExpired() {
  const token = getToken();
  if (!token) return true;
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return true;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (!payload.exp) return true;
    return payload.exp * 1000 < Date.now();
  } catch (e) {
    return true;
  }
}

/**
 * التحقق من حالة تسجيل الدخول
 */
export function isAuthenticated() {
  const token = getToken();
  if (!token) return false;

  if (isTokenExpired()) {
    console.warn('Token expired locally');
    return false;
  }

  return true;
}

/**
 * الحصول على بيانات المستخدم المحفوظة
 */
export function getStoredUser() {
  try {
    const userStr = localStorage.getItem('consumer_profile');
    if (!userStr) return null;
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

/**
 * الحصول على Token
 */
export function getToken() {
  return localStorage.getItem('access_token');
}

/**
 * الحصول على رؤوس المصادقة
 */
export function getAuthHeaders() {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * التحقق من صحة Token عن طريق جلب الـ supermarkets (endpoint محمي)
 */
export async function verifyToken() {
  try {
    const token = getToken();
    if (!token) {
      return false;
    }

    // محاولة استخدام endpoint محمي للتحقق من صحة الـ token
    // نستخدم endpoint بسيط للتحقق
    const { API_CONFIG } = await import('../../config/api.config.js');
    const BASE_URL = `${API_CONFIG.baseURL}/api/v1/consumer`;

    // إضافة timeout للطلب (5 ثواني)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(`${BASE_URL}/supermarkets?latitude=0&longitude=0&radius=1&limit=1`, {
        method: 'GET',
        headers: getAuthHeaders(),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // إذا كان الرد 401 أو 403، الـ token غير صحيح
      if (response.status === 401 || response.status === 403) {
        logout();
        return false;
      }

      // إذا كان الرد ناجح (حتى لو كان 200 أو 400)، الـ token صحيح
      return response.ok || response.status === 400;
    } catch (fetchError) {
      clearTimeout(timeoutId);

      // إذا كان الخطأ بسبب timeout أو network error، نعتبر الـ token صحيح مؤقتاً
      // (لأن المشكلة قد تكون في الاتصال وليس في الـ token)
      if (fetchError.name === 'AbortError' || fetchError.message.includes('network')) {
        console.warn('Token verification timeout/network error, assuming token is valid');
        return true; // نعتبر الـ token صحيح مؤقتاً
      }
      throw fetchError;
    }
  } catch (error) {
    // إذا فشل الطلب بشكل خطير، الـ token غير صحيح
    console.error('Token verification failed:', error);
    // حذف الـ token غير الصحيح فقط إذا كان الخطأ واضح (401, 403)
    if (error.message && (error.message.includes('401') || error.message.includes('403'))) {
      logout();
      return false;
    }
    // في حالة أخطاء أخرى (network, timeout)، نعتبر الـ token صحيح مؤقتاً
    return true;
  }
}


