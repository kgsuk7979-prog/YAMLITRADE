import React, { useRef, useState } from 'react';
import { Film, ImagePlus, Upload, X } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { saveMediaBlob } from '../services/mediaStore';
import { createId } from '../services/repository';
import { PostFormat } from '../types';

interface CreateComposerProps {
  t: TranslationStrings;
  onPublish: (payload: {
    format: PostFormat;
    mediaType: 'image' | 'video';
    mediaSrc: string;
    aspectRatio: '4:3' | '1:1' | '9:16';
    caption: string;
    tags: string[];
    location: string;
    audioLabel: string;
    allowComments: boolean;
  }) => void;
}

export const CreateComposer: React.FC<CreateComposerProps> = ({ t, onPublish }) => {
  const [format, setFormat] = useState<PostFormat>('photo');
  const [caption, setCaption] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [location, setLocation] = useState('');
  const [audioLabel, setAudioLabel] = useState('');
  const [allowComments, setAllowComments] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setMediaUrlInput('');

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    const isVideo = file.type.startsWith('video/');
    setMediaType(isVideo ? 'video' : 'image');
    if (isVideo && format === 'photo') {
      setFormat('reel');
    } else if (!isVideo && format === 'video') {
      setFormat('photo');
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearFile = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setMediaUrlInput('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = mediaUrlInput.trim();
    const hasHttpsUrl = /^https:\/\/.+/.test(trimmedUrl);

    if (!selectedFile && !hasHttpsUrl) {
      setError(t.mediaRequired);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      let mediaSrc: string;
      let resolvedMediaType: 'image' | 'video' = mediaType;

      if (hasHttpsUrl) {
        mediaSrc = trimmedUrl.slice(0, 600);
        resolvedMediaType =
          format !== 'photo' && /\.(mp4|webm|mov)(\?|$)/i.test(trimmedUrl)
            ? 'video'
            : format === 'photo'
              ? 'image'
              : 'image';
      } else if (selectedFile) {
        if (mediaType === 'video') {
          mediaSrc = await saveMediaBlob(createId('vid'), selectedFile);
        } else {
          // Keep device-uploaded images compact in IndexedDB so Firestore documents stay tiny (<1KB)
          mediaSrc = await saveMediaBlob(createId('img'), selectedFile);
        }
      } else {
        setError(t.mediaRequired);
        return;
      }

      const tags = tagsRaw
        .split(/[,،\s]+/)
        .map((tag) => tag.replace(/^#/, '').trim())
        .filter(Boolean)
        .slice(0, 8);

      onPublish({
        format,
        mediaType: resolvedMediaType,
        mediaSrc,
        aspectRatio: format === 'reel' ? '9:16' : '4:3',
        caption: caption.trim(),
        tags,
        location: location.trim(),
        audioLabel: audioLabel.trim(),
        allowComments,
      });

      clearFile();
      setCaption('');
      setTagsRaw('');
      setLocation('');
      setAudioLabel('');
    } catch {
      setError(t.mediaRequired);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-28 md:pb-10">
      <h1 className="text-2xl font-bold text-white mb-5">{t.createTitle}</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Format segmented toggle */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#0B1124] border border-[#1E2D54]">
          {(
            [
              { id: 'photo', label: t.formatPhoto },
              { id: 'video', label: t.formatVideo },
              { id: 'reel', label: t.formatReel },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFormat(item.id)}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                format === item.id
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white'
                  : 'text-[#93A4CB] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Media drop / preview */}
        <input
          ref={inputRef}
          type="file"
          accept={format === 'photo' ? 'image/*' : 'video/*,image/*'}
          onChange={handleFileChange}
          className="hidden"
        />

        {previewUrl ? (
          <div className="relative rounded-2xl overflow-hidden bg-[#0B1124] border border-[#1E2D54]">
            <div className={format === 'reel' ? 'aspect-[9/16] max-h-[460px] mx-auto' : 'aspect-[4/3]'}>
              {mediaType === 'video' ? (
                <video
                  src={previewUrl}
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt={caption || t.createTitle}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="absolute top-3 end-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="h-9 px-3 rounded-xl bg-black/65 backdrop-blur-md text-xs font-semibold text-white cursor-pointer"
              >
                {t.changeMedia}
              </button>
              <button
                type="button"
                onClick={clearFile}
                aria-label={t.close}
                className="w-9 h-9 rounded-xl bg-black/65 backdrop-blur-md flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full min-h-[220px] rounded-2xl bg-[#0B1124] hover:bg-[#0F1730] border border-dashed border-[#2B3F70] hover:border-[#6366F1] flex flex-col items-center justify-center gap-3 p-6 transition-colors cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#141F3D] flex items-center justify-center text-[#6366F1]">
              {format === 'photo' ? (
                <ImagePlus className="w-7 h-7" />
              ) : (
                <Film className="w-7 h-7" />
              )}
            </div>
            <span className="text-sm font-medium text-[#F1F5FF] text-center">
              {t.selectMedia}
            </span>
          </button>
        )}

        <div>
          <label className="block text-xs text-[#93A4CB] mb-1.5">{t.orMediaUrl}</label>
          <input
            type="url"
            value={mediaUrlInput}
            onChange={(e) => {
              const val = e.target.value;
              setMediaUrlInput(val);
              if (/^https:\/\/.+/.test(val.trim())) {
                setSelectedFile(null);
                setPreviewUrl(val.trim());
                setMediaType(/\.(mp4|webm|mov)(\?|$)/i.test(val) ? 'video' : 'image');
              }
            }}
            placeholder={t.mediaUrlPlaceholder}
            dir="ltr"
            className="w-full h-11 px-4 rounded-xl bg-[#0B1124] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none"
          />
        </div>

        {/* Caption & Details */}
        <div className="space-y-3.5">
          <textarea
            rows={4}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={t.captionPlaceholder}
            className="w-full p-4 rounded-2xl bg-[#0B1124] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none resize-none leading-relaxed"
          />

          <input
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder={t.tagsPlaceholder}
            className="w-full h-11 px-4 rounded-xl bg-[#0B1124] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t.locationPlaceholder}
              className="w-full h-11 px-4 rounded-xl bg-[#0B1124] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none"
            />
            {format !== 'photo' && (
              <input
                type="text"
                value={audioLabel}
                onChange={(e) => setAudioLabel(e.target.value)}
                placeholder={t.audioPlaceholder}
                className="w-full h-11 px-4 rounded-xl bg-[#0B1124] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none"
              />
            )}
          </div>

          <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0B1124] border border-[#1E2D54] cursor-pointer">
            <span className="text-sm text-[#DCE5FA]">{t.allowCommentsLabel}</span>
            <input
              type="checkbox"
              checked={allowComments}
              onChange={(e) => setAllowComments(e.target.checked)}
              className="w-5 h-5 accent-[#6366F1]"
            />
          </label>
        </div>

        {error && (
          <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-800/60 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-opacity disabled:opacity-60 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{submitting ? t.publishing : t.publish}</span>
        </button>
      </form>
    </div>
  );
};
