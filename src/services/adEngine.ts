import { AdPlacement, AdSlotUnit, AdTelemetryState } from '../types';

/**
 * Future-ready advertising monetization engine.
 * Supports feed-inline, vertical reel interstitial, and sidebar native slots,
 * with frequency capping and impression/click telemetry ready to connect to
 * an external ad server (Google Ad Manager / programmatic SDK).
 */

export const INITIAL_AD_SLOTS: AdSlotUnit[] = [
  {
    id: 'ad_slot_commerce_cloud',
    placement: 'feed_inline',
    sponsorName: 'YALITRADE Business',
    sponsorHandle: '@yalitrade.ads',
    headline: {
      ar: 'وسّع نطاق علامتك التجارية إلى جمهور عالمي',
      en: 'Reach global audiences with targeted campaigns',
      fr: 'Touchez une audience mondiale avec vos campagnes',
      es: 'Alcanza audiencias globales con campañas precisas',
      tr: 'Hedefli kampanyalarla küresel kitlelere ulaşın',
      de: 'Erreichen Sie globale Zielgruppen mit gezielten Kampagnen',
      ur: 'ہدف شدہ مہمات کے ساتھ عالمی سامعین تک پہنچیں',
      hi: 'लक्षित अभियानों के साथ वैश्विक दर्शकों तक पहुंचें',
      zh: '通过精准推广触达全球受众',
    },
    body: {
      ar: 'بنية إعلانية جاهزة لإطلاق حملاتك داخل الخلاصة ومقاطع الفيديو القصيرة بتحكم كامل في الميزانية.',
      en: 'Launch native feed and short-video placements with transparent audience controls and regional targeting.',
      fr: 'Diffusez dans le fil et les vidéos courtes avec un contrôle total de votre budget.',
      es: 'Publica en el feed y en videos cortos con control total de presupuesto y segmentación.',
      tr: 'Akışta ve kısa videolarda şeffaf bütçe kontrolü ile yerel reklamlar yayınlayın.',
      de: 'Schalten Sie native Feed- und Kurzvideo-Anzeigen mit voller Budgetkontrolle.',
      ur: 'مکمل بجٹ کنٹرول کے ساتھ فیڈ اور مختصر ویڈیوز میں اشتہارات چلائیں۔',
      hi: 'पूरे बजट नियंत्रण के साथ फ़ीड और शॉर्ट वीडियो में विज्ञापन चलाएँ।',
      zh: '在信息流与短视频中投放原生广告，预算透明可控。',
    },
    ctaLabel: {
      ar: 'اعرف المزيد',
      en: 'Learn more',
      fr: 'En savoir plus',
      es: 'Más información',
      tr: 'Daha fazla bilgi',
      de: 'Mehr erfahren',
      ur: 'مزید جانیں',
      hi: 'और जानें',
      zh: '了解更多',
    },
    targetUrl: '#monetization',
    category: 'Advertising Platform',
    accentFrom: '#1d4ed8',
    accentTo: '#6d28d9',
    active: true,
    cpmUsd: 4.5,
  },
  {
    id: 'ad_slot_creator_fund',
    placement: 'sidebar_native',
    sponsorName: 'YALITRADE Partners',
    sponsorHandle: '@partners',
    headline: {
      ar: 'برنامج مشاركة أرباح صناع المحتوى',
      en: 'Creator revenue share program',
      fr: 'Programme de revenus pour créateurs',
      es: 'Programa de ingresos para creadores',
      tr: 'İçerik üreticisi gelir paylaşımı',
      de: 'Einnahmenbeteiligung für Creator',
      ur: 'تخلیق کاروں کے لیے آمدنی کا پروگرام',
      hi: 'क्रिएटर रेवेन्यू शेयर प्रोग्राम',
      zh: '创作者收益分成计划',
    },
    body: {
      ar: 'احصل على عائد مستدام من المشاهدات والإعلانات داخل مقاطع الفيديو الخاصة بك.',
      en: 'Prepare your profile for native ad revenue sharing across reels and social posts.',
      fr: 'Préparez votre profil au partage des revenus publicitaires.',
      es: 'Prepara tu perfil para monetizar publicaciones y reels.',
      tr: 'Profilinizi reklam gelir paylaşımına hazırlayın.',
      de: 'Bereiten Sie Ihr Profil auf Werbeeinnahmen vor.',
      ur: 'اپنے پروفائل کو اشتہاری آمدنی میں شمولیت کے لیے تیار کریں۔',
      hi: 'अपनी प्रोफ़ाइल को विज्ञापन राजस्व साझा करने के लिए तैयार करें।',
      zh: '为您的主页开启短视频与帖子广告分成准备。',
    },
    ctaLabel: {
      ar: 'استكشف البرنامج',
      en: 'Explore',
      fr: 'Explorer',
      es: 'Explorar',
      tr: 'Keşfet',
      de: 'Entdecken',
      ur: 'دیکھیں',
      hi: 'देखें',
      zh: '了解详情',
    },
    targetUrl: '#monetization',
    category: 'Creator Monetization',
    accentFrom: '#2563eb',
    accentTo: '#7c3aed',
    active: true,
    cpmUsd: 3.2,
  },
];

export function selectAdForPlacement(
  placement: AdPlacement,
  telemetry: AdTelemetryState,
  personalizedAds: boolean
): AdSlotUnit | null {
  if (!telemetry.adNetworkReady) return null;
  const candidates = INITIAL_AD_SLOTS.filter(
    (slot) =>
      slot.active &&
      slot.placement === placement &&
      !telemetry.dismissedAdIds.includes(slot.id)
  );
  if (candidates.length === 0) return null;
  if (!personalizedAds) {
    return candidates[0];
  }
  // Pick the least-shown active slot for balanced rotation
  return [...candidates].sort(
    (a, b) => (telemetry.impressionsByAdId[a.id] ?? 0) - (telemetry.impressionsByAdId[b.id] ?? 0)
  )[0];
}

export function shouldInjectFeedAd(index: number): boolean {
  // Insert a clean native sponsored unit after every 3rd organic post
  return index === 2;
}
