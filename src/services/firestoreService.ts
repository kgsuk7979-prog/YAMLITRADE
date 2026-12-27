import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AppNotification,
  Conversation,
  DirectMessage,
  LanguageCode,
  PostComment,
  PostFormat,
  PrivacySettings,
  PublicUser,
  SocialPost,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { createId, pickAvatarGradient } from './repository';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function sanitizeUsername(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '.')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 32);
  return cleaned.length >= 2 ? cleaned : `user.${Math.random().toString(36).slice(2, 6)}`;
}

export function sanitizePublicUrl(raw: string | null | undefined, allowHttp = false): string {
  if (!raw) return '';
  const trimmed = raw.trim().slice(0, 500);
  if (allowHttp && /^https?:\/\/.+/.test(trimmed)) return trimmed;
  if (/^https:\/\/.+/.test(trimmed)) return trimmed;
  return '';
}

export function sanitizeMediaUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, 600);
  if (/^(https:\/\/|\/src\/assets\/|idb:).+/.test(trimmed)) return trimmed;
  return '';
}

export async function ensureUserProfile(
  fbUser: User,
  preferredLanguage: LanguageCode
): Promise<{ publicUser: PublicUser; privateSettings: PrivacySettings & { monetizationEnrolled: boolean; language: LanguageCode } }> {
  const userRef = doc(db, 'users', fbUser.uid);
  const privateRef = doc(db, 'users', fbUser.uid, 'private', 'info');

  let publicSnap;
  try {
    publicSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${fbUser.uid}`);
  }

  if (!publicSnap.exists()) {
    const emailPrefix = (fbUser.email ?? 'creator').split('@')[0];
    const username = sanitizeUsername(`${emailPrefix}.${fbUser.uid.slice(0, 4)}`);
    const displayName = (fbUser.displayName ?? emailPrefix).trim().slice(0, 80) || 'YALITRADE Creator';
    const avatarUrl = sanitizePublicUrl(fbUser.photoURL);
    const gradient = pickAvatarGradient(fbUser.uid);

    const newPublic = {
      id: fbUser.uid,
      username,
      displayName,
      bio: '',
      location: '',
      website: '',
      avatarUrl,
      avatarGradient: gradient,
      verified: false,
      isPrivateAccount: false,
      allowMessagesFrom: 'everyone' as const,
      showActivityInSearch: true,
      followersCount: 0,
      followingCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const newPrivate = {
      ownerId: fbUser.uid,
      email: (fbUser.email ?? '').slice(0, 200),
      showOnlineStatus: true,
      personalizedAds: true,
      monetizationEnrolled: false,
      language: preferredLanguage,
      updatedAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(userRef, newPublic);
      batch.set(privateRef, newPrivate);
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${fbUser.uid}`);
    }

    return {
      publicUser: {
        id: fbUser.uid,
        username,
        displayName,
        bio: '',
        location: '',
        website: '',
        avatarUrl: avatarUrl || null,
        avatarGradient: gradient,
        verified: false,
        isPrivateAccount: false,
        allowMessagesFrom: 'everyone',
        followersCount: 0,
        followingCount: 0,
        createdAt: Date.now(),
      },
      privateSettings: {
        isPrivateAccount: false,
        allowMessagesFrom: 'everyone',
        showOnlineStatus: true,
        showActivityInSearch: true,
        personalizedAds: true,
        monetizationEnrolled: false,
        language: preferredLanguage,
      },
    };
  }

  const pubData = publicSnap.data();
  let privData: Record<string, unknown> = {};
  try {
    const privSnap = await getDoc(privateRef);
    if (privSnap.exists()) {
      privData = privSnap.data();
    } else {
      await setDoc(privateRef, {
        ownerId: fbUser.uid,
        email: (fbUser.email ?? '').slice(0, 200),
        showOnlineStatus: true,
        personalizedAds: true,
        monetizationEnrolled: false,
        language: preferredLanguage,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${fbUser.uid}/private/info`);
  }

  return {
    publicUser: {
      id: String(pubData.id ?? fbUser.uid),
      username: String(pubData.username ?? 'user'),
      displayName: String(pubData.displayName ?? 'User'),
      bio: String(pubData.bio ?? ''),
      location: String(pubData.location ?? ''),
      website: String(pubData.website ?? ''),
      avatarUrl: pubData.avatarUrl ? String(pubData.avatarUrl) : null,
      avatarGradient: String(pubData.avatarGradient ?? 'from-blue-600 to-violet-700'),
      verified: Boolean(pubData.verified),
      isPrivateAccount: Boolean(pubData.isPrivateAccount),
      allowMessagesFrom: (pubData.allowMessagesFrom as PublicUser['allowMessagesFrom']) ?? 'everyone',
      followersCount: Number(pubData.followersCount ?? 0),
      followingCount: Number(pubData.followingCount ?? 0),
      createdAt: toMillis(pubData.createdAt),
    },
    privateSettings: {
      isPrivateAccount: Boolean(pubData.isPrivateAccount),
      allowMessagesFrom: (pubData.allowMessagesFrom as PrivacySettings['allowMessagesFrom']) ?? 'everyone',
      showOnlineStatus: privData.showOnlineStatus !== undefined ? Boolean(privData.showOnlineStatus) : true,
      showActivityInSearch: pubData.showActivityInSearch !== undefined ? Boolean(pubData.showActivityInSearch) : true,
      personalizedAds: privData.personalizedAds !== undefined ? Boolean(privData.personalizedAds) : true,
      monetizationEnrolled: Boolean(privData.monetizationEnrolled),
      language: (privData.language as LanguageCode) ?? preferredLanguage,
    },
  };
}

export async function fetchPublicUsers(uid: string): Promise<PublicUser[]> {
  try {
    const q = query(
      collection(db, 'users'),
      where('showActivityInSearch', '==', true),
      limit(40)
    );
    const snap = await getDocs(q);
    const results: PublicUser[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        username: String(data.username ?? 'user'),
        displayName: String(data.displayName ?? 'User'),
        bio: String(data.bio ?? ''),
        location: String(data.location ?? ''),
        website: String(data.website ?? ''),
        avatarUrl: data.avatarUrl ? String(data.avatarUrl) : null,
        avatarGradient: String(data.avatarGradient ?? 'from-blue-600 to-violet-700'),
        verified: Boolean(data.verified),
        isPrivateAccount: Boolean(data.isPrivateAccount),
        allowMessagesFrom: (data.allowMessagesFrom as PublicUser['allowMessagesFrom']) ?? 'everyone',
        followersCount: Number(data.followersCount ?? 0),
        followingCount: Number(data.followingCount ?? 0),
        createdAt: toMillis(data.createdAt),
      };
    });
    if (!results.some((u) => u.id === uid)) {
      const ownSnap = await getDoc(doc(db, 'users', uid));
      if (ownSnap.exists()) {
        const data = ownSnap.data();
        results.unshift({
          id: String(data.id ?? ownSnap.id),
          username: String(data.username ?? 'user'),
          displayName: String(data.displayName ?? 'User'),
          bio: String(data.bio ?? ''),
          location: String(data.location ?? ''),
          website: String(data.website ?? ''),
          avatarUrl: data.avatarUrl ? String(data.avatarUrl) : null,
          avatarGradient: String(data.avatarGradient ?? 'from-blue-600 to-violet-700'),
          verified: Boolean(data.verified),
          isPrivateAccount: Boolean(data.isPrivateAccount),
          allowMessagesFrom: (data.allowMessagesFrom as PublicUser['allowMessagesFrom']) ?? 'everyone',
          followersCount: Number(data.followersCount ?? 0),
          followingCount: Number(data.followingCount ?? 0),
          createdAt: toMillis(data.createdAt),
        });
      }
    }
    return results;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchPosts(): Promise<(SocialPost & { likesCount: number; commentsCount: number })[]> {
  try {
    const q = query(
      collection(db, 'posts'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        authorId: String(data.authorId),
        format: (data.format as PostFormat) ?? 'photo',
        caption: String(data.caption ?? ''),
        tags: Array.isArray(data.tags) ? data.tags.slice(0, 8).map(String) : [],
        location: String(data.location ?? ''),
        mediaType: (data.mediaType as 'image' | 'video') ?? 'image',
        mediaSrc: String(data.mediaSrc ?? ''),
        aspectRatio: (data.aspectRatio as '4:3' | '1:1' | '9:16') ?? '4:3',
        audioLabel: data.audioLabel ? String(data.audioLabel) : undefined,
        createdAt: toMillis(data.createdAt),
        likedBy: [],
        savedBy: [],
        sharesCount: Number(data.sharesCount ?? 0),
        viewsCount: Number(data.viewsCount ?? 0),
        comments: [],
        allowComments: data.allowComments !== false,
        likesCount: Number(data.likesCount ?? 0),
        commentsCount: Number(data.commentsCount ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'posts');
  }
}

export async function fetchUserFollows(uid: string): Promise<string[]> {
  try {
    const q = query(
      collection(db, 'follows'),
      where('followerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().targetId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'follows');
  }
}

export async function fetchUserSavedPostIds(uid: string): Promise<string[]> {
  try {
    const q = query(
      collection(db, 'savedPosts'),
      where('userId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'savedPosts');
  }
}

export async function fetchPostComments(postId: string): Promise<PostComment[]> {
  const path = `posts/${postId}/comments`;
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'asc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        postId: String(data.postId ?? postId),
        authorId: String(data.authorId),
        text: String(data.text ?? ''),
        createdAt: toMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createPostDoc(
  authorId: string,
  payload: {
    format: PostFormat;
    mediaType: 'image' | 'video';
    mediaSrc: string;
    aspectRatio: '4:3' | '1:1' | '9:16';
    caption: string;
    tags: string[];
    location: string;
    audioLabel: string;
    allowComments: boolean;
  }
): Promise<string> {
  const postId = createId(payload.format === 'reel' ? 'reel' : 'post');
  const safeSrc = sanitizeMediaUrl(payload.mediaSrc);
  if (!safeSrc) {
    throw new Error('Invalid media URL. Use https:// URL or device upload.');
  }
  const path = `posts/${postId}`;
  try {
    await setDoc(doc(db, 'posts', postId), {
      id: postId,
      authorId,
      format: payload.format,
      caption: payload.caption.slice(0, 1000),
      tags: payload.tags.slice(0, 8).map((t) => t.slice(0, 40)),
      location: payload.location.slice(0, 100),
      mediaType: payload.mediaType,
      mediaSrc: safeSrc,
      aspectRatio: payload.aspectRatio,
      audioLabel: payload.audioLabel.slice(0, 120),
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      viewsCount: 0,
      allowComments: payload.allowComments,
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return postId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePostDoc(postId: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleLikeAtomic(
  postId: string,
  userId: string,
  currentlyLiked: boolean,
  authorId: string
): Promise<void> {
  const postRef = doc(db, 'posts', postId);
  const likeRef = doc(db, 'posts', postId, 'likes', userId);
  try {
    const batch = writeBatch(db);
    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(postRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(likeRef, {
        userId,
        postId,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      if (authorId !== userId) {
        const notifId = createId('notif');
        batch.set(doc(db, 'notifications', notifId), {
          id: notifId,
          recipientId: authorId,
          actorId: userId,
          type: 'like',
          postId,
          previewText: '',
          read: false,
          createdAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `posts/${postId}/likes/${userId}`);
  }
}

export async function toggleSaveDoc(
  userId: string,
  postId: string,
  currentlySaved: boolean
): Promise<void> {
  const saveId = `${userId}_${postId}`;
  const ref = doc(db, 'savedPosts', saveId);
  try {
    if (currentlySaved) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        userId,
        postId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `savedPosts/${saveId}`);
  }
}

export async function toggleFollowAtomic(
  followerId: string,
  targetId: string,
  currentlyFollowing: boolean
): Promise<void> {
  const followId = `${followerId}_${targetId}`;
  const followRef = doc(db, 'follows', followId);
  const targetRef = doc(db, 'users', targetId);
  const followerRef = doc(db, 'users', followerId);
  try {
    const batch = writeBatch(db);
    if (currentlyFollowing) {
      batch.delete(followRef);
      batch.update(targetRef, {
        followersCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      batch.update(followerRef, {
        followingCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(followRef, {
        followerId,
        targetId,
        createdAt: serverTimestamp(),
      });
      batch.update(targetRef, {
        followersCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      batch.update(followerRef, {
        followingCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      const notifId = createId('notif');
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        recipientId: targetId,
        actorId: followerId,
        type: 'follow',
        postId: '',
        previewText: '',
        read: false,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `follows/${followId}`);
  }
}

export async function addCommentAtomic(
  postId: string,
  authorId: string,
  postAuthorId: string,
  text: string
): Promise<PostComment> {
  const commentId = createId('c');
  const trimmed = text.trim().slice(0, 500);
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'posts', postId, 'comments', commentId), {
      id: commentId,
      postId,
      authorId,
      text: trimmed,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'posts', postId), {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    if (postAuthorId !== authorId) {
      const notifId = createId('notif');
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        recipientId: postAuthorId,
        actorId: authorId,
        type: 'comment',
        postId,
        previewText: trimmed.slice(0, 180),
        read: false,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return {
      id: commentId,
      postId,
      authorId,
      text: trimmed,
      createdAt: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `posts/${postId}/comments/${commentId}`);
  }
}

export async function incrementShareCount(postId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'posts', postId), {
      sharesCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
  }
}

export async function updatePublicProfileDoc(
  uid: string,
  updates: {
    displayName: string;
    bio: string;
    location: string;
    website: string;
    avatarUrl?: string | null;
  }
): Promise<void> {
  const payload: Record<string, unknown> = {
    displayName: updates.displayName.trim().slice(0, 80),
    bio: updates.bio.trim().slice(0, 300),
    location: updates.location.trim().slice(0, 100),
    website: sanitizePublicUrl(updates.website, true).slice(0, 200),
    updatedAt: serverTimestamp(),
  };
  if (updates.avatarUrl !== undefined) {
    payload.avatarUrl = sanitizePublicUrl(updates.avatarUrl);
  }
  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function updatePrivacyDocs(
  uid: string,
  updates: Partial<PrivacySettings & { monetizationEnrolled: boolean; language: LanguageCode }>
): Promise<void> {
  const publicPatch: Record<string, unknown> = {};
  const privatePatch: Record<string, unknown> = {};

  if (updates.isPrivateAccount !== undefined) publicPatch.isPrivateAccount = updates.isPrivateAccount;
  if (updates.allowMessagesFrom !== undefined) publicPatch.allowMessagesFrom = updates.allowMessagesFrom;
  if (updates.showActivityInSearch !== undefined) publicPatch.showActivityInSearch = updates.showActivityInSearch;

  if (updates.showOnlineStatus !== undefined) privatePatch.showOnlineStatus = updates.showOnlineStatus;
  if (updates.personalizedAds !== undefined) privatePatch.personalizedAds = updates.personalizedAds;
  if (updates.monetizationEnrolled !== undefined) privatePatch.monetizationEnrolled = updates.monetizationEnrolled;
  if (updates.language !== undefined) privatePatch.language = updates.language;

  try {
    const batch = writeBatch(db);
    if (Object.keys(publicPatch).length > 0) {
      batch.update(doc(db, 'users', uid), { ...publicPatch, updatedAt: serverTimestamp() });
    }
    if (Object.keys(privatePatch).length > 0) {
      batch.update(doc(db, 'users', uid, 'private', 'info'), { ...privatePatch, updatedAt: serverTimestamp() });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function ensureConversationDoc(uid: string, otherUid: string): Promise<string> {
  const participants = [uid, otherUid].sort();
  const convId = `${participants[0]}__${participants[1]}`;
  const ref = doc(db, 'conversations', convId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: convId,
        participantIds: participants,
        lastMessageText: '',
        lastSenderId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return convId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}`);
  }
}

export async function sendDirectMessageDoc(
  conversationId: string,
  senderId: string,
  recipientId: string,
  text: string,
  sharedPostId = ''
): Promise<void> {
  const msgId = createId('msg');
  const trimmed = text.trim().slice(0, 1000);
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'conversations', conversationId, 'messages', msgId), {
      id: msgId,
      conversationId,
      senderId,
      text: trimmed,
      sharedPostId,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'conversations', conversationId), {
      lastMessageText: (trimmed || 'Shared a post').slice(0, 300),
      lastSenderId: senderId,
      updatedAt: serverTimestamp(),
    });
    if (recipientId !== senderId) {
      const notifId = createId('notif');
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        recipientId,
        actorId: senderId,
        type: 'message',
        postId: sharedPostId,
        previewText: trimmed.slice(0, 180),
        read: false,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${conversationId}/messages/${msgId}`);
  }
}

export function subscribeToConversations(
  uid: string,
  onData: (conversations: Conversation[]) => void
): () => void {
  const q = query(
    collection(db, 'conversations'),
    where('participantIds', 'array-contains', uid),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: Conversation[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          participantIds: Array.isArray(data.participantIds) ? data.participantIds.map(String) : [],
          lastMessageText: String(data.lastMessageText ?? ''),
          lastSenderId: String(data.lastSenderId ?? ''),
          updatedAt: toMillis(data.updatedAt),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'conversations');
    }
  );
}

export function subscribeToMessages(
  conversationId: string,
  onData: (messages: DirectMessage[]) => void
): () => void {
  const path = `conversations/${conversationId}/messages`;
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const list: DirectMessage[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          conversationId: String(data.conversationId ?? conversationId),
          senderId: String(data.senderId),
          text: String(data.text ?? ''),
          sharedPostId: data.sharedPostId ? String(data.sharedPostId) : undefined,
          createdAt: toMillis(data.createdAt),
          readBy: [],
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeToNotifications(
  uid: string,
  onData: (notifications: AppNotification[]) => void
): () => void {
  const q = query(
    collection(db, 'notifications'),
    where('recipientId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: AppNotification[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          recipientId: String(data.recipientId),
          actorId: String(data.actorId),
          type: (data.type as AppNotification['type']) ?? 'like',
          postId: data.postId ? String(data.postId) : undefined,
          previewText: data.previewText ? String(data.previewText) : undefined,
          read: Boolean(data.read),
          createdAt: toMillis(data.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
    }
  );
}

export async function markAllNotificationsRead(notifications: AppNotification[]): Promise<void> {
  const unread = notifications.filter((n) => !n.read).slice(0, 40);
  if (unread.length === 0) return;
  try {
    const batch = writeBatch(db);
    unread.forEach((n) => {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notifId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notifId}`);
  }
}
