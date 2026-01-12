import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hsa.consumer',
  appName: 'HSA Consumer',
  webDir: 'dist',
  server: {
    androidScheme: 'http',
    // ⚠️ للتطوير فقط - فعّل هذا السطر مع Dev Server
    // url: 'http://192.168.8.184:5175',
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
    webContentsDebuggingEnabled: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      backgroundColor: '#429EBD',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    }
  }
};


export default config;