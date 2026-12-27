import React, { useRef, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Heart,
  MessageCircle,
  Play,
  Share2,
  Trash2,
} from 'lucide-react';
import {
  formatCompactNumber,
  formatRelativeTime,
  TranslationStrings,
} from '../i18n/translations';
import { PublicUser, SocialPost } from '../types';
import { Avatar } from './Avatar';
import { MediaView } from './MediaView';

interface PostCardProps {
  post: SocialPost;
  author: PublicUser;
  activeUserId: string | null;
  isFollowingAuthor: boolean;
  t: TranslationStrings;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onToggleFollow: (authorId: string) => void;
  onOpenComments: (post: SocialPost) => void;
  onOpenShare: (post: SocialPost) => void;
  onOpenUser: (userId: string) => void;
  onDeletePost?: (postId: string) => void;
  onSearchTag: (tag: string) => void;
  onOpenAsReel?: (postId: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  author,
  activeUserId,
  isFollowingAuthor,
  t,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onOpenComments,
  onOpenShare,
  onOpenUser,
  onDeletePost,
  onSearchTag,
  onOpenAsReel,
}) => {
  const isLiked = activeUserId ? post.likedBy.includes(activeUserId) : false;
  const isSaved = activeUserId ? post.savedBy.includes(activeUserId) : false;
  const isOwnPost = activeUserId === post.authorId;
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const lastTapRef = useRef<number>(0);

  const handleMediaTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      if (!isLiked) onToggleLike(post.id);
      setShowHeartBurst(true);
      window.setTimeout(() => setShowHeartBurst(false), 680);
    } else if (post.format === 'reel' && onOpenAsReel) {
      onOpenAsReel(post.id);
    }
    lastTapRef.current = now;
  };

  return (
    <article className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => onOpenUser(author.id)}
          className="flex items-center gap-3 min-w-0 cursor-pointer text-start"
        >
          <Avatar
            name={author.displayName}
            src={author.avatarUrl}
            gradient={author.avatarGradient}
            size="md"
            ring={author.verified}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1 min-w-0">
              <span className="text-sm font-semibold text-[#F1F5FF] truncate">
                {author.displayName}
              </span>
              {author.verified && (
                <BadgeCheck className="w-4 h-4 text-[#3B82F6] shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#93A4CB] truncate">
              <span dir="ltr">@{author.username}</span>
              {post.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{post.location}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums shrink-0">{formatRelativeTime(post.createdAt, t)}</span>
            </div>
          </div>
        </button>

        {!isOwnPost ? (
          <button
            type="button"
            onClick={() => onToggleFollow(author.id)}
            className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFollowingAuthor
                ? 'bg-[#141F3D] text-[#93A4CB] hover:text-white'
                : 'bg-[#1E2D54] text-white hover:bg-[#2563EB]'
            }`}
          >
            {isFollowingAuthor ? t.following : t.follow}
          </button>
        ) : (
          onDeletePost && (
            <button
              type="button"
              onClick={() => onDeletePost(post.id)}
              aria-label={t.deletePost}
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#687AA3] hover:text-rose-400 hover:bg-[#141F3D] transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {/* Media */}
      <div
        className={`relative w-full bg-[#060A18] overflow-hidden select-none ${
          post.aspectRatio === '9:16' ? 'aspect-[4/5]' : 'aspect-[4/3]'
        }`}
        onClick={handleMediaTap}
      >
        <MediaView
          mediaType={post.mediaType}
          mediaSrc={post.mediaSrc}
          alt={post.caption || author.displayName}
          controls={post.mediaType === 'video' && post.format !== 'reel'}
          muted={false}
          loop
          playsInline
          className="w-full h-full object-cover cursor-pointer"
        />

        {post.format === 'reel' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenAsReel?.(post.id);
            }}
            aria-label={t.navReels}
            className="absolute bottom-3 end-3 flex items-center gap-1.5 h-9 px-3 rounded-xl bg-black/65 backdrop-blur-md text-xs font-medium text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t.navReels}</span>
          </button>
        )}

        {showHeartBurst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart className="w-20 h-20 text-white fill-[#7C3AED] drop-shadow-2xl animate-heart-pop" />
          </div>
        )}
      </div>

      {/* Action bar */}
      <div className="px-3 pt-2.5 pb-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            aria-label={t.like}
            className={`min-h-[44px] px-2.5 rounded-xl flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${
              isLiked ? 'text-rose-400 font-semibold' : 'text-[#DCE5FA] hover:bg-[#141F3D]'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            <span className="tabular-nums font-mono text-xs">
              {formatCompactNumber(
                typeof (post as SocialPost & { likesCount?: number }).likesCount === 'number'
                  ? (post as SocialPost & { likesCount: number }).likesCount
                  : post.likedBy.length
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenComments(post)}
            aria-label={t.comment}
            className="min-h-[44px] px-2.5 rounded-xl flex items-center gap-1.5 text-sm text-[#DCE5FA] hover:bg-[#141F3D] transition-colors cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="tabular-nums font-mono text-xs">
              {formatCompactNumber(
                typeof (post as SocialPost & { commentsCount?: number }).commentsCount === 'number'
                  ? Math.max(
                      (post as SocialPost & { commentsCount: number }).commentsCount,
                      post.comments.length
                    )
                  : post.comments.length
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenShare(post)}
            aria-label={t.share}
            className="min-h-[44px] px-2.5 rounded-xl flex items-center gap-1.5 text-sm text-[#DCE5FA] hover:bg-[#141F3D] transition-colors cursor-pointer"
          >
            <Share2 className="w-5 h-5" />
            <span className="tabular-nums font-mono text-xs">{formatCompactNumber(post.sharesCount)}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(post.id)}
          aria-label={isSaved ? t.saved : t.save}
          className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
            isSaved ? 'text-[#6366F1]' : 'text-[#DCE5FA] hover:bg-[#141F3D]'
          }`}
        >
          <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Caption & unboxed metadata */}
      <div className="px-4 pb-4 space-y-2">
        <p className="text-[15px] text-[#E6ECFF] leading-relaxed whitespace-pre-line">
          <button
            type="button"
            onClick={() => onOpenUser(author.id)}
            className="font-semibold text-white me-1.5 hover:text-[#6366F1] transition-colors cursor-pointer"
          >
            {author.displayName}
          </button>
          {post.caption}
        </p>

        {post.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#7C9CFF]">
            {post.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSearchTag(tag)}
                className="hover:underline cursor-pointer"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-[#687AA3] pt-0.5">
          <span className="tabular-nums">{formatCompactNumber(post.viewsCount)} {t.views}</span>
          {post.comments.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onOpenComments(post)}
                className="hover:text-[#F1F5FF] transition-colors cursor-pointer"
              >
                {post.comments.length} {t.comment}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
};
