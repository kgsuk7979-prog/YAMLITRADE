import React, { useMemo, useState } from 'react';
import { BadgeCheck, Search as SearchIcon, X } from 'lucide-react';
import { formatCompactNumber, TranslationStrings } from '../i18n/translations';
import { PublicUser, SocialPost } from '../types';
import { Avatar } from './Avatar';
import { MediaView } from './MediaView';

interface SearchViewProps {
  query: string;
  users: PublicUser[];
  posts: SocialPost[];
  followingIds: string[];
  activeUserId: string | null;
  t: TranslationStrings;
  onQueryChange: (q: string) => void;
  onOpenUser: (userId: string) => void;
  onToggleFollow: (userId: string) => void;
  onOpenPost: (post: SocialPost) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  query,
  users,
  posts,
  followingIds,
  activeUserId,
  t,
  onQueryChange,
  onOpenUser,
  onToggleFollow,
  onOpenPost,
}) => {
  const [scope, setScope] = useState<'all' | 'users' | 'posts'>('all');

  const normalized = query.trim().toLowerCase().replace(/^#/, '');

  const trendingTags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) =>
      p.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1))
    );
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [posts]);

  const matchingUsers = useMemo(() => {
    if (!normalized) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(normalized) ||
        u.username.toLowerCase().includes(normalized) ||
        u.bio.toLowerCase().includes(normalized)
    );
  }, [users, normalized]);

  const matchingPosts = useMemo(() => {
    if (!normalized) return posts;
    return posts.filter(
      (p) =>
        p.caption.toLowerCase().includes(normalized) ||
        p.location.toLowerCase().includes(normalized) ||
        p.tags.some((tag) => tag.toLowerCase().includes(normalized))
    );
  }, [posts, normalized]);

  const showUsers = scope === 'all' || scope === 'users';
  const showPosts = scope === 'all' || scope === 'posts';

  return (
    <div className="max-w-3xl mx-auto px-4 py-5 pb-28 md:pb-10 space-y-6">
      {/* Search bar */}
      <div className="relative">
        <SearchIcon className="w-5 h-5 text-[#687AA3] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full h-12 ps-12 pe-11 rounded-2xl bg-[#0B1124] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label={t.close}
            className="min-w-[36px] min-h-[36px] absolute end-2 top-1/2 -translate-y-1/2 rounded-xl flex items-center justify-center text-[#93A4CB] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B1124] border border-[#1E2D54] w-fit">
        {(
          [
            { id: 'all', label: t.searchTags },
            { id: 'users', label: t.searchUsers },
            { id: 'posts', label: t.searchPosts },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setScope(tab.id)}
            className={`min-h-[36px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              scope === tab.id
                ? 'bg-[#1E2D54] text-white'
                : 'text-[#93A4CB] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Trending topics (clean unboxed text list) */}
      {!normalized && trendingTags.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-[#93A4CB] mb-3">{t.trendingTopics}</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2.5">
            {trendingTags.map(([tag, count]) => (
              <button
                key={tag}
                type="button"
                onClick={() => onQueryChange(tag)}
                className="text-sm text-[#F1F5FF] hover:text-[#6366F1] transition-colors cursor-pointer"
              >
                #{tag}{' '}
                <span className="text-xs text-[#687AA3] tabular-nums">({count})</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* People results */}
      {showUsers && matchingUsers.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-[#93A4CB]">{t.searchUsers}</h2>
          <div className="divide-y divide-[#141F3D] rounded-2xl bg-[#0B1124] border border-[#1E2D54] overflow-hidden">
            {matchingUsers.map((user) => {
              const isOwn = user.id === activeUserId;
              const isFollowing = followingIds.includes(user.id);
              return (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenUser(user.id)}
                    className="flex items-center gap-3 min-w-0 text-start cursor-pointer flex-1"
                  >
                    <Avatar
                      name={user.displayName}
                      src={user.avatarUrl}
                      gradient={user.avatarGradient}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-semibold text-white truncate">
                          {user.displayName}
                        </span>
                        {user.verified && (
                          <BadgeCheck className="w-4 h-4 text-[#3B82F6] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#93A4CB] truncate">
                        <span dir="ltr">@{user.username}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatCompactNumber(user.followersCount)} {t.followers}
                        </span>
                      </p>
                    </div>
                  </button>
                  {!isOwn && (
                    <button
                      type="button"
                      onClick={() => onToggleFollow(user.id)}
                      className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isFollowing
                          ? 'bg-[#141F3D] text-[#93A4CB] hover:text-white'
                          : 'bg-[#2563EB] text-white hover:bg-[#3B82F6]'
                      }`}
                    >
                      {isFollowing ? t.following : t.follow}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Posts Grid */}
      {showPosts && matchingPosts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[#93A4CB]">{t.searchPosts}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {matchingPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => onOpenPost(post)}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-[#0B1124] border border-[#1E2D54] cursor-pointer text-start"
              >
                <MediaView
                  mediaType={post.mediaType}
                  mediaSrc={post.mediaSrc}
                  alt={post.caption}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                  <p className="text-xs text-white line-clamp-2 leading-snug">{post.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {((showUsers && matchingUsers.length === 0) && (showPosts && matchingPosts.length === 0)) && (
        <p className="text-sm text-[#93A4CB] text-center py-12">{t.noResults}</p>
      )}
    </div>
  );
};
