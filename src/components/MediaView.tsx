import React, { useEffect, useState } from 'react';
import { Film, Image as ImageIcon } from 'lucide-react';
import { getMediaBlobUrl } from '../services/mediaStore';

interface MediaViewProps {
  mediaType: 'image' | 'video';
  mediaSrc: string;
  alt: string;
  className?: string;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  playsInline?: boolean;
  controls?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}

export const MediaView: React.FC<MediaViewProps> = ({
  mediaType,
  mediaSrc,
  alt,
  className = '',
  videoRef,
  autoPlay = false,
  loop = true,
  muted = true,
  playsInline = true,
  controls = false,
  onClick,
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(
    mediaSrc.startsWith('idb:') ? null : mediaSrc
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;
    setFailed(false);

    if (!mediaSrc.startsWith('idb:')) {
      setResolvedUrl(mediaSrc);
      return;
    }

    getMediaBlobUrl(mediaSrc).then((url) => {
      if (!active) {
        if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
        return;
      }
      if (url) {
        createdObjectUrl = url.startsWith('blob:') ? url : null;
        setResolvedUrl(url);
      } else {
        setFailed(true);
      }
    });

    return () => {
      active = false;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [mediaSrc]);

  if (failed || !resolvedUrl) {
    return (
      <div
        onClick={onClick}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F1730] via-[#131F40] to-[#1D1540] text-[#93A4CB] ${className}`}
      >
        {mediaType === 'video' ? (
          <Film className="w-8 h-8 mb-2 opacity-60" />
        ) : (
          <ImageIcon className="w-8 h-8 mb-2 opacity-60" />
        )}
        <span className="text-xs opacity-75 px-4 text-center line-clamp-2">{alt}</span>
      </div>
    );
  }

  if (mediaType === 'video') {
    return (
      <video
        ref={videoRef}
        src={resolvedUrl}
        aria-label={alt}
        className={className}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline={playsInline}
        controls={controls}
        onClick={onClick}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onClick={onClick}
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
