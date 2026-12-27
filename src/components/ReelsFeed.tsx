import React, { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Heart,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatCompactNumber, TranslationStrings } from '../i18n/translations';
import { PublicUser, SocialPost } from '../types';
import { Avatar } from './Avatar';
import { MediaView } from './MediaView';

interface ReelSlideProps {
  reel: SocialPost;
  author: PublicUser;
  activeUserId: string | null;
  isFollowing: boolean;
  muted: boolean;
  t: TranslationStrings;
  onToggleMute: () => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onToggleFollow: (authorId: string) => void;
  onOpenComments: (post: SocialPost) => void;
  onOpenShare: (post: SocialPost) => void;
  onOpenUser: (userId: string) => void;
}

const ReelSlide: React.FC<ReelSlideProps> = ({
  reel,
  author,
  activeUserId,
  isFollowing,
  muted,
  t,
  onToggleMute,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onOpenComments,
  onOpenShare,
  onOpenUser,
}) => {
  const isLiked = activeUserId ? reel.likedBy.includes(activeUserId) : false;
  const isSaved = activeUserId ? reel.savedBy.includes(activeUserId) : false;
  const isOwn = activeUserId === reel.authorId;
  const [paused, setPaused] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (paused) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [paused]);

  const handleStageTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 270) {
      if (!isLiked) onToggleLike(reel.id);
      setHeartBurst(true);
      window.setTimeout(() => setHeartBurst(false), 680);
    } else {
      setPaused((p) => !p);
    }
    lastTapRef.current = now;
  };

  return (
    <div className="relative h-full w-full snap-start snap-always flex items-center justify-center bg-[#040712] overflow-hidden">
      <div
        className="relative w-full h-full md:max-w-[440px] md:h-[calc(100%-24px)] md:rounded-3xl overflow-hidden bg-[#060A18] md:border md:border-[#1E2D54] select-none"
        onClick={handleStageTap}
      >
        <div
          className={`w-full h-full ${
            reel.mediaType === 'image' && !paused ? 'animate-reel-drift' : ''
          }`}
        >
          <MediaView
            mediaType={reel.mediaType}
            mediaSrc={reel.mediaSrc}
            alt={reel.caption || author.displayName}
            videoRef={videoRef}
            autoPlay
            loop
            muted={muted}
            playsInline
            className="w-full h-full object-cover"
          />
        </div>

        {/* Measured readability scrims */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#040712]/95 via-[#040712]/55 to-transparent" />

        {/* Center pause indicator */}
        {paused && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-black/55 backdrop-blur-md flex items-center justify-center text-white">
              <Play className="w-7 h-7 fill-current ms-0.5" />
            </div>
          </div>
        )}

        {/* Double-tap heart pop */}
        {heartBurst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart className="w-24 h-24 text-white fill-[#7C3AED] drop-shadow-2xl animate-heart-pop" />
          </div>
        )}

        {/* Top controls */}
        <div
          className="absolute top-3 inset-x-3 flex items-center justify-between gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-xs font-semibold text-white/90 px-2.5 py-1.5 rounded-xl bg-black/40 backdrop-blur-md tabular-nums">
            {formatCompactNumber(reel.viewsCount)} {t.views}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={t.playPause}
              className="min-w-[40px] min-h-[40px] rounded-full bg-black/45 backdrop-blur-md flex items-center justify-center text-white cursor-pointer"
            >
              {paused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={t.muteUnmute}
              className="min-w-[40px] min-h-[40px] rounded-full bg-black/45 backdrop-blur-md flex items-center justify-center text-white cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Right/End Vertical Action Rail */}
        <div
          className="absolute end-3 bottom-24 md:bottom-8 flex flex-col items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onToggleLike(reel.id)}
            aria-label={t.like}
            className="flex flex-col items-center gap-1 min-w-[48px] cursor-pointer"
          >
            <span
              className={`w-12 h-12 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
                isLiked ? 'bg-rose-500/25 text-rose-400' : 'bg-black/45 text-white hover:bg-black/65'
              }`}
            >
              <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
            </span>
            <span className="text-xs font-mono tabular-nums text-white drop-shadow">
              {formatCompactNumber(
                typeof (reel as SocialPost & { likesCount?: number }).likesCount === 'number'
                  ? (reel as SocialPost & { likesCount: number }).likesCount
                  : reel.likedBy.length
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenComments(reel)}
            aria-label={t.comment}
            className="flex flex-col items-center gap-1 min-w-[48px] cursor-pointer"
          >
            <span className="w-12 h-12 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white transition-colors">
              <MessageCircle className="w-6 h-6" />
            </span>
            <span className="text-xs font-mono tabular-nums text-white drop-shadow">
              {formatCompactNumber(
                typeof (reel as SocialPost & { commentsCount?: number }).commentsCount === 'number'
                  ? Math.max(
                      (reel as SocialPost & { commentsCount: number }).commentsCount,
                      reel.comments.length
                    )
                  : reel.comments.length
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenShare(reel)}
            aria-label={t.share}
            className="flex flex-col items-center gap-1 min-w-[48px] cursor-pointer"
          >
            <span className="w-12 h-12 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white transition-colors">
              <Share2 className="w-6 h-6" />
            </span>
            <span className="text-xs font-mono tabular-nums text-white drop-shadow">
              {formatCompactNumber(reel.sharesCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(reel.id)}
            aria-label={isSaved ? t.saved : t.save}
            className="flex flex-col items-center gap-1 min-w-[48px] cursor-pointer"
          >
            <span
              className={`w-12 h-12 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
                isSaved ? 'bg-[#6366F1]/35 text-[#A5B4FC]' : 'bg-black/45 text-white hover:bg-black/65'
              }`}
            >
              <Bookmark className={`w-6 h-6 ${isSaved ? 'fill-current' : ''}`} />
            </span>
          </button>
        </div>

        {/* Bottom Creator & Caption */}
        <div
          className="absolute bottom-20 md:bottom-6 start-4 end-20 text-white space-y-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => onOpenUser(author.id)}
              className="flex items-center gap-2 cursor-pointer min-w-0"
            >
              <Avatar
                name={author.displayName}
                src={author.avatarUrl}
                gradient={author.avatarGradient}
                size="sm"
                ring
              />
              <span className="text-sm font-bold text-white truncate">{author.displayName}</span>
              {author.verified && <BadgeCheck className="w-4 h-4 text-[#60A5FA] shrink-0" />}
            </button>

            {!isOwn && (
              <button
                type="button"
                onClick={() => onToggleFollow(author.id)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isFollowing
                    ? 'bg-white/20 text-white backdrop-blur-md'
                    : 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white'
                }`}
              >
                {isFollowing ? t.following : t.follow}
              </button>
            )}
          </div>

          <p className="text-sm text-[#EEF2FF] leading-relaxed line-clamp-3">{reel.caption}</p>

          {reel.audioLabel && (
            <div className="flex items-center gap-1.5 text-xs text-[#CBD5F5]">
              <Music2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{reel.audioLabel}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ReelsFeedProps {
  reels: SocialPost[];
  usersMap: Record<string, PublicUser>;
  activeUserId: string | null;
  followingIds: string[];
  focusedReelId?: string | null;
  t: TranslationStrings;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onToggleFollow: (authorId: string) => void;
  onOpenComments: (post: SocialPost) => void;
  onOpenShare: (post: SocialPost) => void;
  onOpenUser: (userId: string) => void;
}

export const ReelsFeed: React.FC<ReelsFeedProps> = ({
  reels,
  usersMap,
  activeUserId,
  followingIds,
  focusedReelId,
  t,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onOpenComments,
  onOpenShare,
  onOpenUser,
}) => {
  const [muted, setMuted] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const orderedReels = focusedReelId
    ? [...reels].sort((a, b) => (a.id === focusedReelId ? -1 : b.id === focusedReelId ? 1 : 0))
    : reels;

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [focusedReelId]);

  if (orderedReels.length === 0) {
    return (
      <div className="h-[calc(100dvh-112px)] flex items-center justify-center p-6 text-center text-[#93A4CB]">
        <p className="text-sm">{t.noResults}</p>
      </div>
    );
  }

  return (
    <div
      ref={scrollerRef}
      className="h-[100dvh] md:h-[calc(100dvh-20px)] w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
    >
      {orderedReels.map((reel) => {
        const author = usersMap[reel.authorId];
        if (!author) return null;
        return (
          <ReelSlide
            key={reel.id}
            reel={reel}
            author={author}
            activeUserId={activeUserId}
            isFollowing={followingIds.includes(author.id)}
            muted={muted}
            t={t}
            onToggleMute={() => setMuted((m) => !m)}
            onToggleLike={onToggleLike}
            onToggleSave={onToggleSave}
            onToggleFollow={onToggleFollow}
            onOpenComments={onOpenComments}
            onOpenShare={onOpenShare}
            onOpenUser={onOpenUser}
          />
        );
      })}
    </div>
  );
};
