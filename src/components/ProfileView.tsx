import React, { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  Globe,
  Lock,
  LogOut,
  MessageCircle,
  Settings,
  Shield,
  TrendingUp,
} from 'lucide-react';
import { formatCompactNumber, TranslationStrings } from '../i18n/translations';
import { compressImageToDataUrl } from '../services/mediaStore';
import {
  LanguageCode,
  PrivacySettings,
  PublicUser,
  SocialPost,
  UserProfile,
} from '../types';
import { Avatar } from './Avatar';
import { LanguageSelector } from './LanguageSelector';
import { MediaView } from './MediaView';

interface ProfileViewProps {
  profile: PublicUser;
  fullActiveUser: UserProfile | null;
  isOwnProfile: boolean;
  isFollowing: boolean;
  posts: SocialPost[];
  savedPosts: SocialPost[];
  language: LanguageCode;
  t: TranslationStrings;
  onLanguageChange: (code: LanguageCode) => void;
  onToggleFollow: (userId: string) => void;
  onStartMessage: (userId: string) => void;
  onOpenPost: (post: SocialPost) => void;
  onUpdateProfile: (updates: {
    displayName: string;
    bio: string;
    location: string;
    website: string;
    avatarUrl?: string | null;
  }) => void;
  onUpdatePrivacy: (updates: Partial<PrivacySettings>) => void;
  onToggleMonetization: () => void;
  onSignOut: () => void;
  onRequireAuth: () => void;
  onBack?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  fullActiveUser,
  isOwnProfile,
  isFollowing,
  posts,
  savedPosts,
  language,
  t,
  onLanguageChange,
  onToggleFollow,
  onStartMessage,
  onOpenPost,
  onUpdateProfile,
  onUpdatePrivacy,
  onToggleMonetization,
  onSignOut,
  onRequireAuth,
  onBack,
}) => {
  const [tab, setTab] = useState<'posts' | 'reels' | 'saved'>('posts');
  const [editing, setEditing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [website, setWebsite] = useState(profile.website);
  const [avatarUrlInput, setAvatarUrlInput] = useState(profile.avatarUrl ?? '');
  const [localAvatarPreview, setLocalAvatarPreview] = useState<string | null>(() => {
    try {
      return localStorage.getItem(`yalitrade_avatar_${profile.id}`);
    } catch {
      return null;
    }
  });
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setLocation(profile.location);
    setWebsite(profile.website);
    setAvatarUrlInput(profile.avatarUrl ?? '');
    try {
      setLocalAvatarPreview(localStorage.getItem(`yalitrade_avatar_${profile.id}`));
    } catch {
      setLocalAvatarPreview(null);
    }
    setEditing(false);
    setShowSettings(false);
  }, [profile.id]);

  const userPosts = posts.filter((p) => p.authorId === profile.id && p.format !== 'reel');
  const userReels = posts.filter((p) => p.authorId === profile.id && p.format === 'reel');

  const canViewContent = !profile.isPrivateAccount || isOwnProfile || isFollowing;

  const gridItems =
    tab === 'posts' ? userPosts : tab === 'reels' ? userReels : savedPosts;

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !isOwnProfile) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 360, 0.8);
      setLocalAvatarPreview(dataUrl);
      try {
        localStorage.setItem(`yalitrade_avatar_${profile.id}`, dataUrl);
      } catch {
        // ignore quota errors
      }
    } catch {
      // ignore invalid image
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedAvatar = avatarUrlInput.trim();
    onUpdateProfile({
      displayName: displayName.trim() || profile.displayName,
      bio: bio.trim(),
      location: location.trim(),
      website: website.trim(),
      avatarUrl: cleanedAvatar.startsWith('https://') ? cleanedAvatar : profile.avatarUrl,
    });
    if (cleanedAvatar.startsWith('https://')) {
      setLocalAvatarPreview(null);
      try {
        localStorage.removeItem(`yalitrade_avatar_${profile.id}`);
      } catch {
        // ignore
      }
    }
    setEditing(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 pb-28 md:pb-10 space-y-6">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-[#93A4CB] hover:text-white transition-colors cursor-pointer"
        >
          ← {t.back}
        </button>
      )}

      {/* Profile Header */}
      <section className="rounded-3xl bg-[#0B1124] border border-[#1E2D54] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-5">
          <div className="relative w-fit">
            <Avatar
              name={profile.displayName}
              src={localAvatarPreview ?? profile.avatarUrl}
              gradient={profile.avatarGradient}
              size="xl"
              ring
            />
            {isOwnProfile && (
              <>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  aria-label={t.changeAvatar}
                  className="absolute bottom-0 end-0 w-9 h-9 rounded-full bg-[#2563EB] hover:bg-[#3B82F6] text-white border-2 border-[#0B1124] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-xl font-bold text-white truncate">
                    {profile.displayName}
                  </h1>
                  {profile.verified && (
                    <BadgeCheck className="w-5 h-5 text-[#3B82F6] shrink-0" />
                  )}
                  {profile.isPrivateAccount && (
                    <Lock className="w-4 h-4 text-[#93A4CB] shrink-0" />
                  )}
                </div>
                <p className="text-sm text-[#93A4CB]" dir="ltr">
                  @{profile.username}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isOwnProfile ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setDisplayName(profile.displayName);
                        setBio(profile.bio);
                        setLocation(profile.location);
                        setWebsite(profile.website);
                        setEditing((v) => !v);
                        setShowSettings(false);
                      }}
                      className="min-h-[40px] px-4 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                    >
                      {t.editProfile}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowSettings((v) => !v);
                        setEditing(false);
                      }}
                      aria-label={t.privacySettings}
                      className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                        showSettings
                          ? 'bg-[#6366F1] text-white'
                          : 'bg-[#141F3D] text-[#DCE5FA] hover:bg-[#1E2D54]'
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onToggleFollow(profile.id)}
                      className={`min-h-[40px] px-5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isFollowing
                          ? 'bg-[#141F3D] text-[#DCE5FA] hover:bg-[#1E2D54]'
                          : 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white'
                      }`}
                    >
                      {isFollowing ? t.following : t.follow}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!fullActiveUser) {
                          onRequireAuth();
                          return;
                        }
                        onStartMessage(profile.id);
                      }}
                      className="min-h-[40px] px-4 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{t.messageUser}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {profile.bio && (
              <p className="text-sm text-[#DCE5FA] leading-relaxed max-w-xl">{profile.bio}</p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#93A4CB]">
              {profile.location && <span>{profile.location}</span>}
              {profile.website && (
                <a
                  href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#7C9CFF] hover:underline flex items-center gap-1"
                  dir="ltr"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[180px]">{profile.website.replace(/^https?:\/\//, '')}</span>
                </a>
              )}
            </div>

            <div className="flex items-center gap-6 pt-2 border-t border-[#141F3D]">
              <div>
                <span className="font-mono font-semibold tabular-nums text-white me-1">
                  {userPosts.length + userReels.length}
                </span>
                <span className="text-xs text-[#93A4CB]">{t.profilePosts}</span>
              </div>
              <div>
                <span className="font-mono font-semibold tabular-nums text-white me-1">
                  {formatCompactNumber(profile.followersCount)}
                </span>
                <span className="text-xs text-[#93A4CB]">{t.followers}</span>
              </div>
              <div>
                <span className="font-mono font-semibold tabular-nums text-white me-1">
                  {formatCompactNumber(profile.followingCount)}
                </span>
                <span className="text-xs text-[#93A4CB]">{t.followingCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit profile inline panel */}
        {editing && isOwnProfile && (
          <form onSubmit={handleSaveEdit} className="mt-5 pt-5 border-t border-[#1E2D54] space-y-3">
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={t.displayName}
              className="w-full h-11 px-4 rounded-xl bg-[#060A18] border border-[#1E2D54] text-sm text-white focus:border-[#6366F1] focus:outline-none"
            />
            <input
              type="url"
              value={avatarUrlInput}
              onChange={(e) => setAvatarUrlInput(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              dir="ltr"
              className="w-full h-11 px-4 rounded-xl bg-[#060A18] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none"
            />
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={t.bio}
              className="w-full p-3.5 rounded-xl bg-[#060A18] border border-[#1E2D54] text-sm text-white focus:border-[#6366F1] focus:outline-none resize-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t.location}
                className="w-full h-11 px-4 rounded-xl bg-[#060A18] border border-[#1E2D54] text-sm text-white focus:border-[#6366F1] focus:outline-none"
              />
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder={t.website}
                dir="ltr"
                className="w-full h-11 px-4 rounded-xl bg-[#060A18] border border-[#1E2D54] text-sm text-white focus:border-[#6366F1] focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-xs font-semibold text-white cursor-pointer"
              >
                {t.saveChanges}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="h-10 px-4 rounded-xl bg-[#141F3D] text-xs font-semibold text-[#93A4CB] hover:text-white cursor-pointer"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        )}

        {/* Privacy, Language & Monetization Settings */}
        {showSettings && isOwnProfile && fullActiveUser && (
          <div className="mt-5 pt-5 border-t border-[#1E2D54] space-y-6">
            {/* Language */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-white">{t.languageLabel}</h3>
              <div className="max-w-xs">
                <LanguageSelector value={language} onChange={onLanguageChange} />
              </div>
            </div>

            {/* Privacy */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#6366F1]" />
                <span>{t.privacySettings}</span>
              </h3>

              <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
                <div>
                  <p className="text-sm text-[#F1F5FF]">{t.privateAccount}</p>
                  <p className="text-xs text-[#93A4CB]">{t.privateAccountDesc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={fullActiveUser.privacy.isPrivateAccount}
                  onChange={(e) => onUpdatePrivacy({ isPrivateAccount: e.target.checked })}
                  className="w-5 h-5 accent-[#6366F1] shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
                <p className="text-sm text-[#F1F5FF]">{t.showInSearch}</p>
                <input
                  type="checkbox"
                  checked={fullActiveUser.privacy.showActivityInSearch}
                  onChange={(e) => onUpdatePrivacy({ showActivityInSearch: e.target.checked })}
                  className="w-5 h-5 accent-[#6366F1] shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
                <div>
                  <p className="text-sm text-[#F1F5FF]">{t.personalizedAds}</p>
                  <p className="text-xs text-[#93A4CB]">{t.personalizedAdsDesc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={fullActiveUser.privacy.personalizedAds}
                  onChange={(e) => onUpdatePrivacy({ personalizedAds: e.target.checked })}
                  className="w-5 h-5 accent-[#6366F1] shrink-0"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 py-2">
                <p className="text-sm text-[#F1F5FF]">{t.allowMessagesLabel}</p>
                <select
                  value={fullActiveUser.privacy.allowMessagesFrom}
                  onChange={(e) =>
                    onUpdatePrivacy({
                      allowMessagesFrom: e.target.value as PrivacySettings['allowMessagesFrom'],
                    })
                  }
                  className="h-10 px-3 rounded-xl bg-[#060A18] border border-[#1E2D54] text-sm text-white focus:border-[#6366F1] focus:outline-none"
                >
                  <option value="everyone">{t.msgEveryone}</option>
                  <option value="following">{t.msgFollowing}</option>
                  <option value="nobody">{t.msgNobody}</option>
                </select>
              </div>
            </div>

            {/* Monetization readiness */}
            <div className="pt-4 border-t border-[#141F3D] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#3B82F6]" />
                  <span>{t.monetizationTitle}</span>
                </h3>
                <span className="text-xs text-[#93A4CB]">
                  {fullActiveUser.monetization.enrolled
                    ? t.enrolledStatus
                    : t.notEnrolledStatus}
                </span>
              </div>
              <p className="text-xs text-[#93A4CB] leading-relaxed">{t.monetizationDesc}</p>
              <div className="grid grid-cols-3 gap-3 py-2">
                <div>
                  <p className="text-lg font-mono font-semibold tabular-nums text-white">
                    ${fullActiveUser.monetization.estimatedBalanceUsd.toFixed(2)}
                  </p>
                  <p className="text-xs text-[#687AA3]">{t.estimatedBalance}</p>
                </div>
                <div>
                  <p className="text-lg font-mono font-semibold tabular-nums text-white">
                    {formatCompactNumber(fullActiveUser.monetization.monthlyImpressions)}
                  </p>
                  <p className="text-xs text-[#687AA3]">{t.monthlyImpressions}</p>
                </div>
                <div>
                  <p className="text-lg font-mono font-semibold tabular-nums text-white">
                    {fullActiveUser.monetization.revenueSharePercent}%
                  </p>
                  <p className="text-xs text-[#687AA3]">{t.revenueShare}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleMonetization}
                className="h-10 px-4 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] text-xs font-semibold text-white cursor-pointer"
              >
                {fullActiveUser.monetization.enrolled ? t.cancel : t.enableMonetization}
              </button>
            </div>

            <div className="pt-3 border-t border-[#141F3D] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#687AA3]">{t.localStorageNotice}</p>
              <button
                type="button"
                onClick={onSignOut}
                className="h-10 px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOut}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Content Tabs */}
      <div className="flex items-center gap-6 border-b border-[#1E2D54]">
        {(
          [
            { id: 'posts', label: `${t.profilePosts} (${userPosts.length})` },
            { id: 'reels', label: `${t.profileReels} (${userReels.length})` },
            ...(isOwnProfile
              ? [{ id: 'saved', label: `${t.profileSaved} (${savedPosts.length})` }]
              : []),
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as 'posts' | 'reels' | 'saved')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'border-[#6366F1] text-white'
                : 'border-transparent text-[#93A4CB] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {!canViewContent ? (
        <div className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] py-14 text-center space-y-2">
          <Lock className="w-6 h-6 text-[#93A4CB] mx-auto" />
          <p className="text-sm text-[#93A4CB]">{t.privateContentNote}</p>
        </div>
      ) : gridItems.length === 0 ? (
        <p className="text-sm text-[#93A4CB] text-center py-12">{t.noResults}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {gridItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenPost(item)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[#0B1124] border border-[#1E2D54] cursor-pointer"
            >
              <MediaView
                mediaType={item.mediaType}
                mediaSrc={item.mediaSrc}
                alt={item.caption}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
