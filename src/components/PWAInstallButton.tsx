import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { LanguageCode } from '../types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const LABELS: Record<LanguageCode, { install: string; iosTitle: string; iosBody: string; close: string }> = {
  ar: {
    install: 'تثبيت التطبيق',
    iosTitle: 'تثبيت YALITRADE على iPhone / iPad',
    iosBody: 'اضغط على زر المشاركة في Safari ثم اختر «إضافة إلى الشاشة الرئيسية».',
    close: 'إغلاق',
  },
  en: {
    install: 'Install app',
    iosTitle: 'Install YALITRADE on iPhone / iPad',
    iosBody: 'Tap Share in Safari, then choose Add to Home Screen.',
    close: 'Close',
  },
  fr: {
    install: 'Installer',
    iosTitle: 'Installer YALITRADE',
    iosBody: 'Touchez Partager dans Safari puis Sur l’écran d’accueil.',
    close: 'Fermer',
  },
  es: {
    install: 'Instalar app',
    iosTitle: 'Instalar YALITRADE',
    iosBody: 'Toca Compartir en Safari y luego Añadir a pantalla de inicio.',
    close: 'Cerrar',
  },
  tr: {
    install: 'Uygulamayı kur',
    iosTitle: 'YALITRADE Kurulumu',
    iosBody: 'Safari’de Paylaş’a dokunun ve Ana Ekrana Ekle’yi seçin.',
    close: 'Kapat',
  },
  de: {
    install: 'App installieren',
    iosTitle: 'YALITRADE installieren',
    iosBody: 'Tippen Sie in Safari auf Teilen und dann auf Zum Home-Bildschirm.',
    close: 'Schließen',
  },
  ur: {
    install: 'ایپ انسٹال کریں',
    iosTitle: 'YALITRADE انسٹال کریں',
    iosBody: 'Safari میں شیئر پر ٹیپ کریں اور Add to Home Screen منتخب کریں۔',
    close: 'بند کریں',
  },
  hi: {
    install: 'ऐप इंस्टॉल करें',
    iosTitle: 'YALITRADE इंस्टॉल करें',
    iosBody: 'Safari में Share पर टैप करें और Add to Home Screen चुनें।',
    close: 'बंद करें',
  },
  zh: {
    install: '安装应用',
    iosTitle: '安装 YALITRADE',
    iosBody: '在 Safari 中点击“共享”，然后选择“添加到主屏幕”。',
    close: '关闭',
  },
};

export const PWAInstallButton: React.FC<{ language: LanguageCode; fullWidth?: boolean }> = ({
  language,
  fullWidth = false,
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (isInstalled) return null;
  const copy = LABELS[language] ?? LABELS.ar;

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={async () => {
          await deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          if (outcome === 'accepted') {
            setIsInstalled(true);
            setDeferredPrompt(null);
          }
        }}
        className={`h-10 px-3.5 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] border border-[#2B3F70] text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        <Download className="w-4 h-4 text-[#60A5FA] shrink-0" />
        <span>{copy.install}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`h-10 px-3.5 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] border border-[#2B3F70] text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            fullWidth ? 'w-full' : ''
          }`}
        >
          <Download className="w-4 h-4 text-[#60A5FA] shrink-0" />
          <span>{copy.install}</span>
        </button>
        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-[#0B1124] border border-[#1E2D54] p-5 space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-base font-bold text-white">{copy.iosTitle}</h3>
              <p className="text-sm text-[#93A4CB] leading-relaxed">{copy.iosBody}</p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full h-10 rounded-xl bg-[#1E2D54] text-sm font-semibold text-white cursor-pointer"
              >
                {copy.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
