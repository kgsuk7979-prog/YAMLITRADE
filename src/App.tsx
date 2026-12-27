import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import {
  BadgeCheck,
  Bell,
  Film,
  Home,
  MessageCircle,
  Plus,
  Search,
  User,
} from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { Avatar } from './components/Avatar';
import { CommentsSheet } from './components/CommentsSheet';
import { CreateComposer } from './components/CreateComposer';
import { LanguageSelector } from './components/LanguageSelector';
import { MessagesView } from './components/MessagesView';
import { NotificationsView } from './components/NotificationsView';
import { PostCard } from './components/PostCard';
import { ProfileView } from './components/ProfileView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReelsFeed } from './components/ReelsFeed';
import { SearchView } from './components/SearchView';
import { ShareSheet } from './components/ShareSheet';
import { SponsoredCard } from './components/SponsoredCard';
import { INITIAL_SEED_STATE } from './data/seed';
import {
  formatCompactNumber,
  getLanguageDir,
  TRANSLATIONS,
} from './i18n/translations';
import { selectAdForPlacement, shouldInjectFeedAd } from './services/adEngine';
import { auth } from './services/firebase';
import { signInWithGoogleHybrid, signOutHybrid } from './services/nativeAuth';
import {
  addCommentAtomic,
  createPostDoc,
  deletePostDoc,
  ensureConversationDoc,
  ensureUserProfile,
  fetchPostComments,
  fetchPosts,
  fetchPublicUsers,
  fetchUserFollows,
  fetchUserSavedPostIds,
  incrementShareCount,
  markAllNotificationsRead,
  markNotificationRead,
  sendDirectMessageDoc,
  subscribeToConversations,
  subscribeToMessages,
  subscribeToNotifications,
  toggleFollowAtomic,
  toggleLikeAtomic,
  toggleSaveDoc,
  updatePrivacyDocs,
  updatePublicProfileDoc,
} from './services/firestoreService';
import { deleteMediaBlob } from './services/mediaStore';
import { bindAndroidBackButton, initNativeShell } from './services/nativeBridge';
import { loadStore, saveStore, toPublicUser } from './services/repository';
import {
  AppNotification,
  AppTab,
  Conversation,
  DirectMessage,
  LanguageCode,
  PostFormat,
  PrivacySettings,
  PublicUser,
  SocialPost,
  UserProfile,
  YaliStoreState,
} from './types';

type FeedPost = SocialPost & { likesCount?: number; commentsCount?: number };

export default function App() {
  const [localPrefs, setLocalPrefs] = useState<YaliStoreState>(() => loadStore());
  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [activeProfile, setActiveProfile] = useState<PublicUser | null>(null);
  const [activePrivate, setActivePrivate] = useState<
    PrivacySettings & { monetizationEnrolled: boolean }
  >({
    isPrivateAccount: false,
    allowMessagesFrom: 'everyone',
    showOnlineStatus: true,
    showActivityInSearch: true,
    personalizedAds: true,
    monetizationEnrolled: false,
  });

  // Cloud Firestore data when signed in
  const [cloudUsers, setCloudUsers] = useState<PublicUser[]>([]);
  const [cloudPosts, setCloudPosts] = useState<FeedPost[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messagesByConv, setMessagesByConv] = useState<Record<string, DirectMessage[]>>({});
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [activeTab, setActiveTab] = useState<AppTab>('feed');
  const [feedMode, setFeedMode] = useState<'forYou' | 'following'>('forYou');
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);
  const [focusedReelId, setFocusedReelId] = useState<string | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [sharePostId, setSharePostId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = TRANSLATIONS[localPrefs.language] ?? TRANSLATIONS.ar;
  const dir = getLanguageDir(localPrefs.language);

  useEffect(() => {
    document.documentElement.lang = localPrefs.language;
    document.documentElement.dir = dir;
  }, [localPrefs.language, dir]);

  useEffect(() => {
    saveStore(localPrefs);
  }, [localPrefs]);

  // Configure native Android status bar & splash screen when running in Capacitor
  useEffect(() => {
    void initNativeShell();
  }, []);

  // Route Android hardware back button cleanly before exiting app
  useEffect(() => {
    return bindAndroidBackButton(() => {
      if (authModalOpen) {
        setAuthModalOpen(false);
        return true;
      }
      if (commentsPostId) {
        setCommentsPostId(null);
        return true;
      }
      if (sharePostId) {
        setSharePostId(null);
        return true;
      }
      if (activeTab === 'messages' && selectedConversationId) {
        setSelectedConversationId(null);
        return true;
      }
      if (activeTab === 'profile' && viewingUserId) {
        setViewingUserId(null);
        setActiveTab('feed');
        return true;
      }
      if (activeTab !== 'feed') {
        setActiveTab('feed');
        return true;
      }
      return false;
    });
  }, [authModalOpen, commentsPostId, sharePostId, activeTab, selectedConversationId, viewingUserId]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load user profile & Firestore collections once authenticated
  useEffect(() => {
    if (!authReady) return;
    if (!fbUser) {
      setActiveProfile(null);
      setCloudUsers([]);
      setCloudPosts([]);
      setFollowingIds([]);
      setSavedPostIds([]);
      setLikedPostIds([]);
      setConversations([]);
      setMessagesByConv({});
      setNotifications([]);
      return;
    }

    let cancelled = false;

    const hydrate = async () => {
      const { publicUser, privateSettings } = await ensureUserProfile(
        fbUser,
        localPrefs.language
      );
      if (cancelled) return;

      setActiveProfile(publicUser);
      setActivePrivate({
        isPrivateAccount: privateSettings.isPrivateAccount,
        allowMessagesFrom: privateSettings.allowMessagesFrom,
        showOnlineStatus: privateSettings.showOnlineStatus,
        showActivityInSearch: privateSettings.showActivityInSearch,
        personalizedAds: privateSettings.personalizedAds,
        monetizationEnrolled: privateSettings.monetizationEnrolled,
      });

      const [users, posts, follows, saved] = await Promise.all([
        fetchPublicUsers(fbUser.uid),
        fetchPosts(),
        fetchUserFollows(fbUser.uid),
        fetchUserSavedPostIds(fbUser.uid),
      ]);
      if (cancelled) return;

      setCloudUsers(users);
      setCloudPosts(posts);
      setFollowingIds(follows);
      setSavedPostIds(saved);
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [authReady, fbUser?.uid]);

  // Real-time listeners for conversations & notifications (gated on auth)
  useEffect(() => {
    if (!authReady || !fbUser) return;
    const unsubConvs = subscribeToConversations(fbUser.uid, setConversations);
    const unsubNotifs = subscribeToNotifications(fbUser.uid, setNotifications);
    return () => {
      unsubConvs();
      unsubNotifs();
    };
  }, [authReady, fbUser?.uid]);

  // Real-time listener for currently selected message thread
  useEffect(() => {
    if (!authReady || !fbUser || !selectedConversationId) return;
    const unsubMsgs = subscribeToMessages(selectedConversationId, (msgs) => {
      setMessagesByConv((prev) => ({ ...prev, [selectedConversationId]: msgs }));
    });
    return unsubMsgs;
  }, [authReady, fbUser?.uid, selectedConversationId]);

  // Fetch comments when user opens comments drawer for a Firestore post
  useEffect(() => {
    if (!authReady || !fbUser || !commentsPostId) return;
    const isCloudPost = cloudPosts.some((p) => p.id === commentsPostId);
    if (!isCloudPost) return;
    let cancelled = false;
    fetchPostComments(commentsPostId).then((comments) => {
      if (cancelled) return;
      setCloudPosts((prev) =>
        prev.map((p) => (p.id === commentsPostId ? { ...p, comments } : p))
      );
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, fbUser?.uid, commentsPostId]);

  // Merge cloud users/posts with curated showcase content so the feed is rich on first visit
  const allUsers = useMemo<PublicUser[]>(() => {
    const seedUsers = INITIAL_SEED_STATE.users.map(toPublicUser);
    const map = new Map<string, PublicUser>();
    cloudUsers.forEach((u) => map.set(u.id, u));
    if (activeProfile) map.set(activeProfile.id, activeProfile);
    seedUsers.forEach((u) => {
      if (!map.has(u.id)) map.set(u.id, u);
    });
    return [...map.values()];
  }, [cloudUsers, activeProfile]);

  const usersMap = useMemo(() => {
    const map: Record<string, PublicUser> = {};
    allUsers.forEach((u) => {
      map[u.id] = u;
    });
    return map;
  }, [allUsers]);

  const allPosts = useMemo<FeedPost[]>(() => {
    const mergedCloud: FeedPost[] = cloudPosts.map((p) => ({
      ...p,
      likedBy:
        activeProfile && likedPostIds.includes(p.id)
          ? [activeProfile.id]
          : [],
      savedBy:
        activeProfile && savedPostIds.includes(p.id)
          ? [activeProfile.id]
          : [],
    }));
    const showcasePosts: FeedPost[] = INITIAL_SEED_STATE.posts.map((p) => ({
      ...p,
      likedBy:
        activeProfile && likedPostIds.includes(p.id)
          ? [...new Set([...p.likedBy, activeProfile.id])]
          : p.likedBy,
      savedBy:
        activeProfile && savedPostIds.includes(p.id)
          ? [...new Set([...p.savedBy, activeProfile.id])]
          : p.savedBy,
    }));
    return [...mergedCloud, ...showcasePosts];
  }, [cloudPosts, activeProfile, likedPostIds, savedPostIds]);

  const postsMap = useMemo(() => {
    const map: Record<string, FeedPost> = {};
    allPosts.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [allPosts]);

  const fullActiveUserProfile: UserProfile | null = useMemo(() => {
    if (!activeProfile || !fbUser) return null;
    return {
      ...activeProfile,
      email: fbUser.email ?? '',
      passwordHash: '',
      passwordSalt: '',
      privacy: {
        isPrivateAccount: activePrivate.isPrivateAccount,
        allowMessagesFrom: activePrivate.allowMessagesFrom,
        showOnlineStatus: activePrivate.showOnlineStatus,
        showActivityInSearch: activePrivate.showActivityInSearch,
        personalizedAds: activePrivate.personalizedAds,
      },
      monetization: {
        eligible: true,
        enrolled: activePrivate.monetizationEnrolled,
        revenueSharePercent: 55,
        estimatedBalanceUsd: 0,
        monthlyImpressions: cloudPosts
          .filter((p) => p.authorId === activeProfile.id)
          .reduce((acc, p) => acc + p.viewsCount, 0),
      },
      blockedUserIds: [],
    };
  }, [activeProfile, fbUser, activePrivate, cloudPosts]);

  const unreadNotifsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const requireAuth = useCallback(() => {
    setAuthModalOpen(true);
  }, []);

  const handleGoogleSignIn = useCallback(async (): Promise<string | null> => {
    try {
      await signInWithGoogleHybrid(t.authErrorInvalid);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : t.authErrorInvalid;
    }
  }, [t.authErrorInvalid]);

  const handleSignOut = useCallback(async () => {
    await signOutHybrid();
    setViewingUserId(null);
    setSelectedConversationId(null);
    setActiveTab('feed');
  }, []);

  const handleLanguageChange = useCallback(
    (code: LanguageCode) => {
      setLocalPrefs((prev) => ({ ...prev, language: code }));
      if (fbUser) {
        void updatePrivacyDocs(fbUser.uid, { language: code });
      }
    },
    [fbUser]
  );

  const isCloudPost = useCallback(
    (postId: string) => cloudPosts.some((p) => p.id === postId),
    [cloudPosts]
  );

  const isCloudUser = useCallback(
    (userId: string) => cloudUsers.some((u) => u.id === userId),
    [cloudUsers]
  );

  const handleToggleLike = useCallback(
    (postId: string) => {
      if (!activeProfile) {
        requireAuth();
        return;
      }
      const post = postsMap[postId];
      if (!post) return;
      const currentlyLiked = likedPostIds.includes(postId);

      setLikedPostIds((prev) =>
        currentlyLiked ? prev.filter((id) => id !== postId) : [...prev, postId]
      );
      if (isCloudPost(postId)) {
        setCloudPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, likesCount: Math.max(0, (p.likesCount ?? 0) + (currentlyLiked ? -1 : 1)) }
              : p
          )
        );
        void toggleLikeAtomic(postId, activeProfile.id, currentlyLiked, post.authorId);
      }
    },
    [activeProfile, postsMap, likedPostIds, isCloudPost, requireAuth]
  );

  const handleToggleSave = useCallback(
    (postId: string) => {
      if (!activeProfile) {
        requireAuth();
        return;
      }
      const currentlySaved = savedPostIds.includes(postId);
      setSavedPostIds((prev) =>
        currentlySaved ? prev.filter((id) => id !== postId) : [...prev, postId]
      );
      if (isCloudPost(postId)) {
        void toggleSaveDoc(activeProfile.id, postId, currentlySaved);
      }
    },
    [activeProfile, savedPostIds, isCloudPost, requireAuth]
  );

  const handleToggleFollow = useCallback(
    (targetUserId: string) => {
      if (!activeProfile) {
        requireAuth();
        return;
      }
      if (targetUserId === activeProfile.id) return;
      const currentlyFollowing = followingIds.includes(targetUserId);
      setFollowingIds((prev) =>
        currentlyFollowing
          ? prev.filter((id) => id !== targetUserId)
          : [...prev, targetUserId]
      );
      if (isCloudUser(targetUserId)) {
        void toggleFollowAtomic(activeProfile.id, targetUserId, currentlyFollowing);
        setCloudUsers((prev) =>
          prev.map((u) =>
            u.id === targetUserId
              ? { ...u, followersCount: Math.max(0, u.followersCount + (currentlyFollowing ? -1 : 1)) }
              : u.id === activeProfile.id
                ? { ...u, followingCount: Math.max(0, u.followingCount + (currentlyFollowing ? -1 : 1)) }
                : u
          )
        );
        setActiveProfile((prev) =>
          prev
            ? { ...prev, followingCount: Math.max(0, prev.followingCount + (currentlyFollowing ? -1 : 1)) }
            : prev
        );
      }
    },
    [activeProfile, followingIds, isCloudUser, requireAuth]
  );

  const handleAddComment = useCallback(
    (postId: string, text: string) => {
      if (!activeProfile) {
        requireAuth();
        return;
      }
      const post = postsMap[postId];
      if (!post) return;
      if (isCloudPost(postId)) {
        void addCommentAtomic(postId, activeProfile.id, post.authorId, text).then((comment) => {
          setCloudPosts((prev) =>
            prev.map((p) =>
              p.id === postId
                ? {
                    ...p,
                    comments: [...p.comments, comment],
                    commentsCount: (p.commentsCount ?? p.comments.length) + 1,
                  }
                : p
            )
          );
        });
      } else {
        showToast(t.postComment);
      }
    },
    [activeProfile, postsMap, isCloudPost, requireAuth, showToast, t.postComment]
  );

  const handleCopyPostLink = useCallback(
    (post: SocialPost) => {
      const link = `${window.location.origin}/#post/${post.id}`;
      navigator.clipboard?.writeText(link).catch(() => {});
      if (isCloudPost(post.id)) {
        setCloudPosts((prev) =>
          prev.map((p) =>
            p.id === post.id ? { ...p, sharesCount: p.sharesCount + 1 } : p
          )
        );
        void incrementShareCount(post.id);
      }
      showToast(t.shareCopied);
    },
    [isCloudPost, showToast, t.shareCopied]
  );

  const handleShareToUser = useCallback(
    async (post: SocialPost, recipientId: string) => {
      if (!activeProfile) {
        requireAuth();
        return;
      }
      const convId = await ensureConversationDoc(activeProfile.id, recipientId);
      await sendDirectMessageDoc(
        convId,
        activeProfile.id,
        recipientId,
        post.caption.slice(0, 120),
        isCloudPost(post.id) ? post.id : ''
      );
      if (isCloudPost(post.id)) {
        void incrementShareCount(post.id);
      }
      setSelectedConversationId(convId);
      showToast(t.shareSentToDm);
    },
    [activeProfile, isCloudPost, requireAuth, showToast, t.shareSentToDm]
  );

  const handlePublish = useCallback(
    (payload: {
      format: PostFormat;
      mediaType: 'image' | 'video';
      mediaSrc: string;
      aspectRatio: '4:3' | '1:1' | '9:16';
      caption: string;
      tags: string[];
      location: string;
      audioLabel: string;
      allowComments: boolean;
    }) => {
      if (!activeProfile) {
        requireAuth();
        return;
      }
      void createPostDoc(activeProfile.id, payload).then((postId) => {
        const newPost: FeedPost = {
          id: postId,
          authorId: activeProfile.id,
          format: payload.format,
          caption: payload.caption,
          tags: payload.tags,
          location: payload.location,
          mediaType: payload.mediaType,
          mediaSrc: payload.mediaSrc,
          aspectRatio: payload.aspectRatio,
          audioLabel: payload.audioLabel || undefined,
          createdAt: Date.now(),
          likedBy: [],
          savedBy: [],
          sharesCount: 0,
          viewsCount: 0,
          comments: [],
          allowComments: payload.allowComments,
          likesCount: 0,
          commentsCount: 0,
        };
        setCloudPosts((prev) => [newPost, ...prev]);
        showToast(t.publishedSuccess);
        if (payload.format === 'reel') {
          setFocusedReelId(newPost.id);
          setActiveTab('reels');
        } else {
          setActiveTab('feed');
        }
      });
    },
    [activeProfile, requireAuth, showToast, t.publishedSuccess]
  );

  const handleDeletePost = useCallback(
    (postId: string) => {
      const target = cloudPosts.find((p) => p.id === postId);
      if (!target) return;
      if (target.mediaSrc.startsWith('idb:')) {
        void deleteMediaBlob(target.mediaSrc);
      }
      setCloudPosts((prev) => prev.filter((p) => p.id !== postId));
      void deletePostDoc(postId);
    },
    [cloudPosts]
  );

  const handleStartConversation = useCallback(
    (otherUserId: string) => {
      if (!activeProfile) {
        requireAuth();
        return;
      }
      void ensureConversationDoc(activeProfile.id, otherUserId).then((convId) => {
        setSelectedConversationId(convId);
        setActiveTab('messages');
      });
    },
    [activeProfile, requireAuth]
  );

  const handleSendMessage = useCallback(
    (conversationId: string, text: string) => {
      if (!activeProfile) return;
      const conv = conversations.find((c) => c.id === conversationId);
      const peerId = conv?.participantIds.find((id) => id !== activeProfile.id) ?? '';
      void sendDirectMessageDoc(conversationId, activeProfile.id, peerId, text, '');
    },
    [activeProfile, conversations]
  );

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    void markAllNotificationsRead(notifications);
  }, [notifications]);

  const handleNotificationClick = useCallback(
    (notif: AppNotification) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
      );
      if (!notif.read) {
        void markNotificationRead(notif.id);
      }
      if (notif.type === 'message') {
        handleStartConversation(notif.actorId);
      } else if (notif.type === 'follow') {
        setViewingUserId(notif.actorId);
        setActiveTab('profile');
      } else if (notif.postId && postsMap[notif.postId]) {
        const post = postsMap[notif.postId];
        if (post.format === 'reel') {
          setFocusedReelId(post.id);
          setActiveTab('reels');
        } else {
          setCommentsPostId(post.id);
        }
      }
    },
    [handleStartConversation, postsMap]
  );

  const handleUpdateProfile = useCallback(
    (updates: {
      displayName: string;
      bio: string;
      location: string;
      website: string;
      avatarUrl?: string | null;
    }) => {
      if (!activeProfile) return;
      setActiveProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: updates.displayName,
              bio: updates.bio,
              location: updates.location,
              website: updates.website,
              avatarUrl: updates.avatarUrl !== undefined ? updates.avatarUrl : prev.avatarUrl,
            }
          : prev
      );
      void updatePublicProfileDoc(activeProfile.id, updates);
    },
    [activeProfile]
  );

  const handleUpdatePrivacy = useCallback(
    (updates: Partial<PrivacySettings>) => {
      if (!activeProfile) return;
      setActivePrivate((prev) => ({ ...prev, ...updates }));
      setActiveProfile((prev) =>
        prev
          ? {
              ...prev,
              isPrivateAccount: updates.isPrivateAccount ?? prev.isPrivateAccount,
              allowMessagesFrom: updates.allowMessagesFrom ?? prev.allowMessagesFrom,
            }
          : prev
      );
      void updatePrivacyDocs(activeProfile.id, updates);
    },
    [activeProfile]
  );

  const handleToggleMonetization = useCallback(() => {
    if (!activeProfile) return;
    const next = !activePrivate.monetizationEnrolled;
    setActivePrivate((prev) => ({ ...prev, monetizationEnrolled: next }));
    void updatePrivacyDocs(activeProfile.id, { monetizationEnrolled: next });
  }, [activeProfile, activePrivate.monetizationEnrolled]);

  const handleAdImpression = useCallback((adId: string) => {
    setLocalPrefs((prev) => ({
      ...prev,
      ads: {
        ...prev.ads,
        impressionsByAdId: {
          ...prev.ads.impressionsByAdId,
          [adId]: (prev.ads.impressionsByAdId[adId] ?? 0) + 1,
        },
      },
    }));
  }, []);

  const handleAdClick = useCallback(
    (adId: string) => {
      setLocalPrefs((prev) => ({
        ...prev,
        ads: {
          ...prev.ads,
          clicksByAdId: {
            ...prev.ads.clicksByAdId,
            [adId]: (prev.ads.clicksByAdId[adId] ?? 0) + 1,
          },
        },
      }));
      if (activeProfile) {
        setViewingUserId(null);
        setActiveTab('profile');
      } else {
        requireAuth();
      }
    },
    [activeProfile, requireAuth]
  );

  const handleAdDismiss = useCallback((adId: string) => {
    setLocalPrefs((prev) => ({
      ...prev,
      ads: {
        ...prev.ads,
        dismissedAdIds: [...new Set([...prev.ads.dismissedAdIds, adId])],
      },
    }));
  }, []);

  const openUserProfile = useCallback((userId: string) => {
    setViewingUserId(userId);
    setActiveTab('profile');
  }, []);

  const openPostSmart = useCallback((post: SocialPost) => {
    if (post.format === 'reel') {
      setFocusedReelId(post.id);
      setActiveTab('reels');
    } else {
      setCommentsPostId(post.id);
    }
  }, []);

  const visibleFeedPosts = useMemo(() => {
    const sorted = [...allPosts].sort((a, b) => b.createdAt - a.createdAt);
    return sorted.filter((p) => {
      if (feedMode === 'following') {
        return followingIds.includes(p.authorId) || p.authorId === activeProfile?.id;
      }
      return true;
    });
  }, [allPosts, feedMode, followingIds, activeProfile]);

  const reelsList = useMemo(
    () =>
      [...allPosts]
        .filter((p) => p.format === 'reel' || p.mediaType === 'video')
        .sort((a, b) => b.createdAt - a.createdAt),
    [allPosts]
  );

  const suggestedCreators = useMemo(
    () => allUsers.filter((u) => u.id !== activeProfile?.id).slice(0, 4),
    [allUsers, activeProfile]
  );

  const feedAd = useMemo(
    () => selectAdForPlacement('feed_inline', localPrefs.ads, activePrivate.personalizedAds),
    [localPrefs.ads, activePrivate.personalizedAds]
  );

  const sidebarAd = useMemo(
    () => selectAdForPlacement('sidebar_native', localPrefs.ads, activePrivate.personalizedAds),
    [localPrefs.ads, activePrivate.personalizedAds]
  );

  const trendingTags = useMemo(() => {
    const map = new Map<string, number>();
    allPosts.forEach((p) =>
      p.tags.forEach((tag) => map.set(tag, (map.get(tag) ?? 0) + 1))
    );
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [allPosts]);

  const activeConvMessages = useMemo(
    () => (selectedConversationId ? messagesByConv[selectedConversationId] ?? [] : []),
    [selectedConversationId, messagesByConv]
  );

  const profileToDisplay = viewingUserId
    ? usersMap[viewingUserId] ?? null
    : activeProfile;

  const isOwnProfile = Boolean(activeProfile && profileToDisplay?.id === activeProfile.id);
  const savedPosts = useMemo(
    () => allPosts.filter((p) => savedPostIds.includes(p.id)),
    [allPosts, savedPostIds]
  );

  const desktopNavItems: {
    id: AppTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'feed', label: t.navFeed, icon: Home },
    { id: 'reels', label: t.navReels, icon: Film },
    { id: 'search', label: t.navSearch, icon: Search },
    { id: 'create', label: t.navCreate, icon: Plus },
    { id: 'messages', label: t.navMessages, icon: MessageCircle },
    { id: 'notifications', label: t.navNotifications, icon: Bell, badge: unreadNotifsCount },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  const handleNavClick = (tab: AppTab) => {
    if (tab === 'create' && !activeProfile) {
      requireAuth();
      return;
    }
    if (tab === 'profile') {
      setViewingUserId(null);
      if (!activeProfile) {
        requireAuth();
        return;
      }
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-dvh bg-[#060A18] text-[#F1F5FF] flex flex-col md:flex-row">
      {/* Desktop / Tablet Sidebar Navigation */}
      <aside className="hidden md:flex flex-col justify-between w-20 lg:w-64 shrink-0 border-e border-[#1E2D54] bg-[#060A18] sticky top-0 h-dvh px-3 lg:px-4 py-5">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className="flex items-center gap-2.5 px-2.5 cursor-pointer w-full"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center font-display font-bold text-white text-base shrink-0">
              Y
            </span>
            <span className="hidden lg:block font-display font-bold text-xl tracking-tight text-white">
              YALITRADE
            </span>
          </button>

          <nav className="space-y-1">
            {desktopNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id && (item.id !== 'profile' || !viewingUserId);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-center lg:justify-start gap-3.5 min-h-[46px] px-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#141F3D] text-white font-semibold'
                      : 'text-[#93A4CB] hover:bg-[#0B1124] hover:text-white'
                  }`}
                >
                  <span className="relative flex items-center justify-center shrink-0">
                    <Icon
                      className={`w-5 h-5 ${
                        item.id === 'create'
                          ? 'text-[#6366F1]'
                          : active
                            ? 'text-[#3B82F6]'
                            : ''
                      }`}
                    />
                    {item.badge && item.badge > 0 ? (
                      <span className="absolute -top-1.5 -end-2 min-w-[16px] h-4 px-1 rounded-full bg-[#7C3AED] text-[10px] font-mono font-semibold text-white flex items-center justify-center">
                        {item.badge}
                      </span>
                    ) : null}
                  </span>
                  <span className="hidden lg:inline text-sm">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="hidden lg:block space-y-2.5">
            <PWAInstallButton language={localPrefs.language} fullWidth />
            <LanguageSelector value={localPrefs.language} onChange={handleLanguageChange} />
          </div>

          {activeProfile ? (
            <button
              type="button"
              onClick={() => {
                setViewingUserId(null);
                setActiveTab('profile');
              }}
              className="w-full flex items-center justify-center lg:justify-start gap-2.5 p-2 rounded-xl hover:bg-[#0B1124] transition-colors cursor-pointer"
            >
              <Avatar
                name={activeProfile.displayName}
                src={activeProfile.avatarUrl}
                gradient={activeProfile.avatarGradient}
                size="sm"
              />
              <div className="hidden lg:block min-w-0 text-start">
                <p className="text-xs font-semibold text-white truncate">
                  {activeProfile.displayName}
                </p>
                <p className="text-[11px] text-[#687AA3] truncate" dir="ltr">
                  @{activeProfile.username}
                </p>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={requireAuth}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer px-2"
            >
              <span className="hidden lg:inline">{t.signIn}</span>
              <User className="w-5 h-5 mx-auto lg:hidden" />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Top Bar (hidden on full-screen Reels tab) */}
      {activeTab !== 'reels' && (
        <header className="md:hidden sticky top-0 z-30 h-[52px] px-3 flex items-center justify-between gap-2 bg-[#060A18]/92 backdrop-blur-md border-b border-[#1E2D54]">
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className="font-display font-bold text-lg tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            YALITRADE
          </button>
          <div className="flex items-center gap-1 shrink-0">
            <PWAInstallButton language={localPrefs.language} />
            <LanguageSelector
              value={localPrefs.language}
              onChange={handleLanguageChange}
              compact
            />
            <button
              type="button"
              onClick={() => setActiveTab('search')}
              aria-label={t.navSearch}
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#DCE5FA] hover:bg-[#141F3D] cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              aria-label={t.navNotifications}
              className="relative min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#DCE5FA] hover:bg-[#141F3D] cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifsCount > 0 && (
                <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-[#7C3AED]" />
              )}
            </button>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0">
        {activeTab === 'feed' && (
          <div className="max-w-5xl mx-auto flex justify-center gap-8 px-3 sm:px-5 py-4 pb-24 md:pb-10">
            <div className="w-full max-w-[600px] space-y-5">
              {/* Stories / Creators Rail */}
              <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar pb-1">
                {allUsers.map((creator) => (
                  <button
                    key={creator.id}
                    type="button"
                    onClick={() => openUserProfile(creator.id)}
                    className="flex flex-col items-center gap-1.5 shrink-0 w-16 cursor-pointer"
                  >
                    <Avatar
                      name={creator.displayName}
                      src={creator.avatarUrl}
                      gradient={creator.avatarGradient}
                      size="lg"
                      ring
                    />
                    <span className="text-[11px] text-[#DCE5FA] truncate w-full text-center">
                      {creator.displayName.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>

              {/* Feed Mode Tabs + Auth button */}
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B1124] border border-[#1E2D54]">
                  <button
                    type="button"
                    onClick={() => setFeedMode('forYou')}
                    className={`min-h-[36px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      feedMode === 'forYou'
                        ? 'bg-[#1E2D54] text-white'
                        : 'text-[#93A4CB] hover:text-white'
                    }`}
                  >
                    {t.feedForYou}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedMode('following')}
                    className={`min-h-[36px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      feedMode === 'following'
                        ? 'bg-[#1E2D54] text-white'
                        : 'text-[#93A4CB] hover:text-white'
                    }`}
                  >
                    {t.feedFollowing}
                  </button>
                </div>

                {!activeProfile && (
                  <button
                    type="button"
                    onClick={requireAuth}
                    className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    {t.signIn}
                  </button>
                )}
              </div>

              {/* Posts Stream */}
              {visibleFeedPosts.length === 0 ? (
                <div className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] px-6 py-14 text-center space-y-3">
                  <p className="text-sm text-[#93A4CB]">{t.emptyFollowing}</p>
                  <button
                    type="button"
                    onClick={() => setFeedMode('forYou')}
                    className="h-10 px-4 rounded-xl bg-[#141F3D] text-xs font-semibold text-white cursor-pointer"
                  >
                    {t.feedForYou}
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {visibleFeedPosts.map((post, idx) => {
                    const author = usersMap[post.authorId];
                    if (!author) return null;
                    return (
                      <React.Fragment key={post.id}>
                        <PostCard
                          post={post}
                          author={author}
                          activeUserId={activeProfile?.id ?? null}
                          isFollowingAuthor={followingIds.includes(author.id)}
                          t={t}
                          onToggleLike={handleToggleLike}
                          onToggleSave={handleToggleSave}
                          onToggleFollow={handleToggleFollow}
                          onOpenComments={(p) => setCommentsPostId(p.id)}
                          onOpenShare={(p) => setSharePostId(p.id)}
                          onOpenUser={openUserProfile}
                          onDeletePost={
                            activeProfile?.id === post.authorId && isCloudPost(post.id)
                              ? handleDeletePost
                              : undefined
                          }
                          onSearchTag={(tag) => {
                            setSearchQuery(tag);
                            setActiveTab('search');
                          }}
                          onOpenAsReel={(reelId) => {
                            setFocusedReelId(reelId);
                            setActiveTab('reels');
                          }}
                        />
                        {shouldInjectFeedAd(idx) && feedAd && (
                          <SponsoredCard
                            ad={feedAd}
                            language={localPrefs.language}
                            t={t}
                            variant="feed"
                            onImpression={handleAdImpression}
                            onClick={handleAdClick}
                            onDismiss={handleAdDismiss}
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Desktop Right Discovery Rail */}
            <aside className="hidden xl:flex flex-col gap-5 w-80 shrink-0 sticky top-5 h-fit">
              <div className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] p-4 space-y-3.5">
                <h2 className="text-sm font-semibold text-white">{t.suggestedCreators}</h2>
                <div className="space-y-3">
                  {suggestedCreators.map((creator) => {
                    const isFollowing = followingIds.includes(creator.id);
                    return (
                      <div key={creator.id} className="flex items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => openUserProfile(creator.id)}
                          className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer"
                        >
                          <Avatar
                            name={creator.displayName}
                            src={creator.avatarUrl}
                            gradient={creator.avatarGradient}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-semibold text-white truncate">
                                {creator.displayName}
                              </span>
                              {creator.verified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-[#687AA3] tabular-nums truncate">
                              {formatCompactNumber(creator.followersCount)} {t.followers}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleFollow(creator.id)}
                          className={`min-h-[32px] px-3 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                            isFollowing
                              ? 'bg-[#141F3D] text-[#93A4CB]'
                              : 'bg-[#1E2D54] text-white hover:bg-[#2563EB]'
                          }`}
                        >
                          {isFollowing ? t.following : t.follow}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {trendingTags.length > 0 && (
                <div className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] p-4 space-y-2.5">
                  <h2 className="text-sm font-semibold text-white">{t.trendingTopics}</h2>
                  <div className="flex flex-wrap gap-x-3.5 gap-y-2">
                    {trendingTags.map(([tag, count]) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setSearchQuery(tag);
                          setActiveTab('search');
                        }}
                        className="text-xs text-[#93A4CB] hover:text-white transition-colors cursor-pointer"
                      >
                        #{tag} <span className="text-[#687AA3] tabular-nums">({count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {sidebarAd && (
                <SponsoredCard
                  ad={sidebarAd}
                  language={localPrefs.language}
                  t={t}
                  variant="sidebar"
                  onImpression={handleAdImpression}
                  onClick={handleAdClick}
                  onDismiss={handleAdDismiss}
                />
              )}

              <p className="text-[11px] text-[#687AA3] px-1 leading-relaxed">
                YALITRADE · {t.localStorageNotice}
              </p>
            </aside>
          </div>
        )}

        {activeTab === 'reels' && (
          <ReelsFeed
            reels={reelsList}
            usersMap={usersMap}
            activeUserId={activeProfile?.id ?? null}
            followingIds={followingIds}
            focusedReelId={focusedReelId}
            t={t}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onToggleFollow={handleToggleFollow}
            onOpenComments={(p) => setCommentsPostId(p.id)}
            onOpenShare={(p) => setSharePostId(p.id)}
            onOpenUser={openUserProfile}
          />
        )}

        {activeTab === 'search' && (
          <SearchView
            query={searchQuery}
            users={allUsers}
            posts={allPosts}
            followingIds={followingIds}
            activeUserId={activeProfile?.id ?? null}
            t={t}
            onQueryChange={setSearchQuery}
            onOpenUser={openUserProfile}
            onToggleFollow={handleToggleFollow}
            onOpenPost={openPostSmart}
          />
        )}

        {activeTab === 'create' && (
          <CreateComposer t={t} onPublish={handlePublish} />
        )}

        {activeTab === 'messages' && (
          <MessagesView
            activeUserId={activeProfile?.id ?? null}
            users={allUsers}
            usersMap={usersMap}
            conversations={conversations}
            messages={activeConvMessages}
            postsMap={postsMap}
            followingIds={followingIds}
            selectedConversationId={selectedConversationId}
            t={t}
            onSelectConversation={setSelectedConversationId}
            onStartConversation={handleStartConversation}
            onSendMessage={handleSendMessage}
            onOpenUser={openUserProfile}
            onOpenPost={openPostSmart}
            onRequireAuth={requireAuth}
          />
        )}

        {activeTab === 'notifications' && (
          <NotificationsView
            activeUserId={activeProfile?.id ?? null}
            notifications={notifications}
            usersMap={usersMap}
            postsMap={postsMap}
            t={t}
            onMarkAllRead={handleMarkAllRead}
            onNotificationClick={handleNotificationClick}
            onRequireAuth={requireAuth}
          />
        )}

        {activeTab === 'profile' && profileToDisplay && (
          <ProfileView
            profile={profileToDisplay}
            fullActiveUser={fullActiveUserProfile}
            isOwnProfile={isOwnProfile}
            isFollowing={followingIds.includes(profileToDisplay.id)}
            posts={allPosts}
            savedPosts={savedPosts}
            language={localPrefs.language}
            t={t}
            onLanguageChange={handleLanguageChange}
            onToggleFollow={handleToggleFollow}
            onStartMessage={handleStartConversation}
            onOpenPost={openPostSmart}
            onUpdateProfile={handleUpdateProfile}
            onUpdatePrivacy={handleUpdatePrivacy}
            onToggleMonetization={handleToggleMonetization}
            onSignOut={handleSignOut}
            onRequireAuth={requireAuth}
            onBack={
              viewingUserId
                ? () => {
                    setViewingUserId(null);
                    setActiveTab('feed');
                  }
                : undefined
            }
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 pb-safe bg-[#060A18]/92 backdrop-blur-md border-t border-[#1E2D54] grid grid-cols-5 items-center"
      >
        {(
          [
            { id: 'feed', label: t.navFeed, icon: Home },
            { id: 'reels', label: t.navReels, icon: Film },
            { id: 'create', label: t.navCreate, icon: Plus, accent: true },
            { id: 'messages', label: t.navMessages, icon: MessageCircle },
            { id: 'profile', label: t.navProfile, icon: User },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-label={item.label}
              className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              {'accent' in item && item.accent ? (
                <span className="w-10 h-8 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
              ) : (
                <>
                  <Icon
                    className={`w-5 h-5 ${active ? 'text-[#60A5FA]' : 'text-[#93A4CB]'}`}
                  />
                  <span
                    className={`text-[10px] font-medium leading-none truncate max-w-[64px] ${
                      active ? 'text-white' : 'text-[#93A4CB]'
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Modals & Sheets */}
      <AuthModal
        open={authModalOpen}
        t={t}
        onClose={() => setAuthModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
      />

      <CommentsSheet
        post={commentsPostId ? postsMap[commentsPostId] ?? null : null}
        usersMap={usersMap}
        activeUserId={activeProfile?.id ?? null}
        t={t}
        onClose={() => setCommentsPostId(null)}
        onAddComment={handleAddComment}
        onOpenUser={openUserProfile}
        onRequireAuth={requireAuth}
      />

      <ShareSheet
        post={sharePostId ? postsMap[sharePostId] ?? null : null}
        users={allUsers}
        activeUserId={activeProfile?.id ?? null}
        t={t}
        onClose={() => setSharePostId(null)}
        onCopyLink={handleCopyPostLink}
        onShareToUser={handleShareToUser}
      />

      {/* Floating toast */}
      {toast && (
        <div
          role="status"
          className="fixed top-16 md:top-5 inset-x-0 z-50 flex justify-center px-4 pointer-events-none"
        >
          <div className="px-4 py-2.5 rounded-xl bg-[#141F3D] border border-[#3B82F6]/50 text-xs font-semibold text-white shadow-2xl animate-fade-up">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
