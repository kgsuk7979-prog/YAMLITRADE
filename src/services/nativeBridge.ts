import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function initNativeShell(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#060A18' });
  } catch {
    // Ignore on unsupported webviews
  }
  try {
    await SplashScreen.hide();
  } catch {
    // Ignore if splash screen already hidden
  }
}

export function bindAndroidBackButton(onBack: () => boolean): () => void {
  if (!isNativeAndroid()) return () => {};

  let handle: { remove: () => Promise<void> } | null = null;
  let disposed = false;

  CapApp.addListener('backButton', ({ canGoBack }) => {
    const handled = onBack();
    if (!handled) {
      if (canGoBack) {
        window.history.back();
      } else {
        void CapApp.exitApp();
      }
    }
  }).then((listener) => {
    if (disposed) {
      void listener.remove();
    } else {
      handle = listener;
    }
  });

  return () => {
    disposed = true;
    if (handle) void handle.remove();
  };
}
