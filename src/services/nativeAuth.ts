import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

function formatNativeAuthError(error: unknown, fallbackMessage: string): Error {
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const lower = rawMessage.toLowerCase();

  if (lower.includes('cancel')) {
    return new Error('تم إلغاء تسجيل الدخول بحساب Google.');
  }

  if (
    rawMessage.includes('10:') ||
    lower.includes('developer_error') ||
    lower.includes('statuscode=10')
  ) {
    return new Error(
      'يلزم ربط بصمة SHA-1 وملف google-services.json لتطبيق com.yalitrade.app في Firebase Console لتفعيل تسجيل الدخول الأصلي بـ Google على Android.'
    );
  }

  if (lower.includes('unauthorized-domain')) {
    return new Error(
      'النطاق غير مصرّح به في Firebase. تأكد من تثبيت آخر نسخة APK تستخدم تسجيل الدخول الأصلي لـ Android.'
    );
  }

  if (lower.includes('network')) {
    return new Error('تعذر الاتصال بالشبكة أثناء تسجيل الدخول. تحقق من اتصال الإنترنت وحاول مجدداً.');
  }

  return new Error(rawMessage || fallbackMessage);
}

/**
 * Signs in with Google:
 * - On native Android/iOS (Capacitor): uses native Google Sign-In / Credential Manager
 *   via @capacitor-firebase/authentication (never WebView popup, avoiding auth/unauthorized-domain),
 *   then bridges the Google ID token into Firebase JS SDK via signInWithCredential.
 * - On web/PWA: keeps standard Firebase signInWithPopup flow.
 */
export async function signInWithGoogleHybrid(fallbackMessage: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    await signInWithPopup(auth, googleProvider);
    return;
  }

  try {
    let result;
    try {
      result = await FirebaseAuthentication.signInWithGoogle({
        skipNativeAuth: true,
        useCredentialManager: true,
      });
    } catch (credentialManagerError) {
      const msg =
        credentialManagerError instanceof Error
          ? credentialManagerError.message.toLowerCase()
          : String(credentialManagerError ?? '').toLowerCase();
      // Do not re-prompt if the user explicitly canceled the sheet
      if (msg.includes('cancel')) {
        throw credentialManagerError;
      }
      // Fallback to classic native Android GoogleSignInClient (still native, never WebView)
      result = await FirebaseAuthentication.signInWithGoogle({
        skipNativeAuth: true,
        useCredentialManager: false,
      });
    }

    const idToken = result.credential?.idToken;
    if (!idToken) {
      throw new Error(
        'لم يتم استلام رمز Google ID Token من النظام. تأكد من إعداد SHA-1 وملف google-services.json في Firebase Console.'
      );
    }

    const credential = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(auth, credential);
  } catch (error) {
    throw formatNativeAuthError(error, fallbackMessage);
  }
}

/**
 * Signs out from both native Google Credential state (on Android/iOS) and Firebase JS Auth.
 */
export async function signOutHybrid(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await FirebaseAuthentication.signOut();
    } catch {
      // Continue clearing Firebase JS session even if native credential state is already empty
    }
  }
  await signOut(auth);
}
