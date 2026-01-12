/**
 * إعدادات API لتطبيق المستهلك
 */

const isNative = typeof window !== 'undefined' &&
  window.Capacitor !== undefined &&
  typeof window.Capacitor.isNativePlatform === 'function' &&
  window.Capacitor.isNativePlatform();

// قائمة IPs محتملة
export const POSSIBLE_IPS = [
  '192.168.8.184',
  "10.123.252.95",
  '192.168.1.3',
  '192.168.1.100',
  '192.168.0.100',
  '192.168.43.1',
  '192.168.137.1',
  '10.0.2.2'
];

function getApiBaseUrl() {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  if (isNative) {
    const savedIP = localStorage.getItem('backend_ip') || POSSIBLE_IPS[0];
    return `http://${savedIP}:8000`;
  }

  return 'https://srv1265534.hstgr.cloud';
}

export const API_CONFIG = {
  baseURL: getApiBaseUrl(),
  timeout: 30000,
};






