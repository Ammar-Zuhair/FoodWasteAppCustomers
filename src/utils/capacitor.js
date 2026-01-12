/**
 * Capacitor utilities for mobile app
 */
import { Capacitor } from '@capacitor/core';
import { Camera } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Network } from '@capacitor/network';

/**
 * Check if running on native platform
 */
export const isNative = () => {
  return Capacitor.isNativePlatform();
};

/**
 * Check if running on Android
 */
export const isAndroid = () => {
  return Capacitor.getPlatform() === 'android';
};

/**
 * Initialize StatusBar
 */
export async function initStatusBar(theme = 'dark') {
  try {
    if (isNative()) {
      await StatusBar.setStyle({
        style: theme === 'dark' ? Style.Dark : Style.Light,
      });
      await StatusBar.setBackgroundColor({
        color: theme === 'dark' ? '#0f172a' : '#ffffff',
      });
      await StatusBar.setOverlaysWebView({ overlay: true });
    }
  } catch (error) {
    console.warn('Failed to initialize status bar:', error);
  }
}

/**
 * Get current network status
 */
export async function getNetworkStatus() {
  try {
    if (!isNative()) {
      return {
        connected: navigator.onLine,
        connectionType: 'wifi',
      };
    }

    const status = await Network.getStatus();
    return {
      connected: status.connected,
      connectionType: status.connectionType,
    };
  } catch (error) {
    console.error('Error getting network status:', error);
    return {
      connected: true,
      connectionType: 'unknown',
    };
  }
}






