import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { AdSlotUnit, LanguageCode } from '../types';

interface SponsoredCardProps {
  ad: AdSlotUnit;
  language: LanguageCode;
  t: TranslationStrings;
  variant?: 'feed' | 'sidebar';
  onImpression: (adId: string) => void;
  onClick: (adId: string) => void;
  onDismiss: (adId: string) => void;
}

export const SponsoredCard: React.FC<SponsoredCardProps> = ({
  ad,
  language,
  t,
  variant = 'feed',
  onImpression,
  onClick,
  onDismiss,
}) => {
  const reportedRef = useRef<string | null>(null);

  useEffect(() => {
    if (reportedRef.current !== ad.id) {
      reportedRef.current = ad.id;
      onImpression(ad.id);
    }
  }, [ad.id, onImpression]);

  const headline = ad.headline[language] ?? ad.headline.en;
  const body = ad.body[language] ?? ad.body.en;
  const cta = ad.ctaLabel[language] ?? ad.ctaLabel.en;

  if (variant === 'sidebar') {
    return (
      <div className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 text-xs text-[#93A4CB]">
            <span className="font-medium text-[#F1F5FF] truncate">{ad.sponsorName}</span>
            <span aria-hidden="true">·</span>
            <span>{t.sponsored}</span>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(ad.id)}
            aria-label={t.hideAd}
            className="text-[#687AA3] hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <h4 className="text-sm font-semibold text-[#F1F5FF] leading-snug">{headline}</h4>
        <p className="text-xs text-[#93A4CB] mt-1.5 leading-relaxed">{body}</p>
        <button
          type="button"
          onClick={() => onClick(ad.id)}
          className="mt-3 w-full h-9 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] text-xs font-semibold text-[#F1F5FF] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>{cta}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#6366F1]" />
        </button>
      </div>
    );
  }

  return (
    <article className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-[#93A4CB] min-w-0">
          <span className="font-semibold text-[#F1F5FF] truncate">{ad.sponsorName}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{t.sponsored}</span>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(ad.id)}
          className="text-xs text-[#687AA3] hover:text-[#F1F5FF] px-2 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.hideAd}
        </button>
      </div>

      <div
        className="px-5 py-6 text-white"
        style={{
          backgroundImage: `linear-gradient(135deg, ${ad.accentFrom}33 0%, ${ad.accentTo}26 60%, #0B1124 100%)`,
        }}
      >
        <h3 className="text-lg font-bold text-white leading-snug max-w-lg">{headline}</h3>
        <p className="text-sm text-[#CBD5F5] mt-2 leading-relaxed max-w-xl">{body}</p>
        <button
          type="button"
          onClick={() => onClick(ad.id)}
          className="mt-4 inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-sm font-semibold text-white transition-opacity cursor-pointer"
        >
          <span>{cta}</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
};
