export type LanguageCode = 'ar' | 'en' | 'fr' | 'es' | 'tr' | 'de' | 'ur' | 'hi' | 'zh';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  dir: 'rtl' | 'ltr';
}

export type AppTab = 'feed' | 'reels' | 'search' | 'create' | 'messages' | 'notifications' | 'profile';

export interface PrivacySettings {
  isPrivateAccount: boolean;
  allowMessagesFrom: 'everyone' | 'following' | 'nobody';
  showOnlineStatus: boolean;
  showActivityInSearch: boolean;
  personalizedAds: boolean;
}

export interface CreatorMonetizationProfile {
  eligible: boolean;
  enrolled: boolean;
  revenueSharePercent: number;
  estimatedBalanceUsd: number;
  monthlyImpressions: number;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  bio: string;
  location: string;
  website: string;
  avatarUrl: string | null;
  avatarGradient: string;
  verified: boolean;
  createdAt: number;
  followersCount: number;
  followingCount: number;
  privacy: PrivacySettings;
  monetization: CreatorMonetizationProfile;
  blockedUserIds: string[];
}

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  location: string;
  website: string;
  avatarUrl: string | null;
  avatarGradient: string;
  verified: boolean;
  isPrivateAccount: boolean;
  allowMessagesFrom: 'everyone' | 'following' | 'nobody';
  followersCount: number;
  followingCount: number;
  createdAt: number;
}

export type PostFormat = 'photo' | 'video' | 'reel';

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  createdAt: number;
}

export interface SocialPost {
  id: string;
  authorId: string;
  format: PostFormat;
  caption: string;
  tags: string[];
  location: string;
  mediaType: 'image' | 'video';
  /** Direct URL string (bundled image asset, data URL) OR "idb:<key>" stored in IndexedDB */
  mediaSrc: string;
  posterSrc?: string;
  aspectRatio: '4:3' | '1:1' | '9:16';
  audioLabel?: string;
  durationSec?: number;
  createdAt: number;
  likedBy: string[];
  savedBy: string[];
  sharesCount: number;
  viewsCount: number;
  comments: PostComment[];
  allowComments: boolean;
}

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  sharedPostId?: string;
  createdAt: number;
  readBy: string[];
}

export interface Conversation {
  id: string;
  participantIds: string[];
  updatedAt: number;
  lastMessageText: string;
  lastSenderId: string;
}

export type NotificationType = 'like' | 'comment' | 'follow' | 'message' | 'share';

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  type: NotificationType;
  postId?: string;
  previewText?: string;
  createdAt: number;
  read: boolean;
}

export type AdPlacement = 'feed_inline' | 'reel_interstitial' | 'sidebar_native';

export interface AdSlotUnit {
  id: string;
  placement: AdPlacement;
  sponsorName: string;
  sponsorHandle: string;
  headline: Record<LanguageCode, string>;
  body: Record<LanguageCode, string>;
  ctaLabel: Record<LanguageCode, string>;
  targetUrl: string;
  category: string;
  accentFrom: string;
  accentTo: string;
  active: boolean;
  cpmUsd: number;
}

export interface AdTelemetryState {
  impressionsByAdId: Record<string, number>;
  clicksByAdId: Record<string, number>;
  dismissedAdIds: string[];
  frequencyCapPerSession: number;
  adNetworkReady: boolean;
}

export interface YaliStoreState {
  users: UserProfile[];
  follows: Record<string, string[]>; // userId -> array of followed userIds
  posts: SocialPost[];
  conversations: Conversation[];
  messages: DirectMessage[];
  notifications: AppNotification[];
  activeUserId: string | null;
  language: LanguageCode;
  ads: AdTelemetryState;
}
