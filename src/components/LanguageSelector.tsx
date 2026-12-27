import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGES } from '../i18n/translations';
import { LanguageCode } from '../types';

interface LanguageSelectorProps {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((l) => l.code === value) ?? LANGUAGES[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={current.nativeName}
        className={`flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-xl text-[#F1F5FF] hover:bg-[#141F3D] border border-transparent hover:border-[#1E2D54] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'text-xs' : 'text-sm w-full justify-between'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Globe className="w-4 h-4 text-[#6366F1] shrink-0" />
          <span className="truncate font-medium">{compact ? current.code.toUpperCase() : current.nativeName}</span>
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-[#93A4CB] transition-transform shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute z-50 mt-2 end-0 w-48 max-h-80 overflow-y-auto rounded-2xl bg-[#0B1124] border border-[#1E2D54] shadow-2xl shadow-black/50 p-1.5 animate-fade-up"
        >
          {LANGUAGES.map((lang) => {
            const selected = lang.code === value;
            return (
              <button
                key={lang.code}
                type="button"
                role="menuitem"
                onClick={() => {
                  onChange(lang.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 min-h-[40px] rounded-xl text-sm transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#141F3D] text-white font-semibold'
                    : 'text-[#93A4CB] hover:bg-[#0F1730] hover:text-[#F1F5FF]'
                }`}
              >
                <span className="truncate">{lang.nativeName}</span>
                {selected && <Check className="w-4 h-4 text-[#3B82F6] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
