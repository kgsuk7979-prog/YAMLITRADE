import { INITIAL_SEED_STATE } from '../data/seed';
import {
  LanguageCode,
  PublicUser,
  UserProfile,
  YaliStoreState,
} from '../types';

const STORAGE_KEY = 'yalitrade_platform_state_v1';

const AVATAR_GRADIENTS = [
  'from-blue-600 to-violet-700',
  'from-indigo-600 to-blue-700',
  'from-violet-600 to-indigo-800',
  'from-sky-600 to-violet-700',
  'from-blue-700 to-purple-700',
];

export function loadStore(): YaliStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_SEED_STATE);
    const parsed = JSON.parse(raw) as Partial<YaliStoreState>;
    return {
      ...structuredClone(INITIAL_SEED_STATE),
      ...parsed,
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : structuredClone(INITIAL_SEED_STATE.users),
      posts: Array.isArray(parsed.posts) ? parsed.posts : structuredClone(INITIAL_SEED_STATE.posts),
      follows: parsed.follows ?? {},
      conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      language: (parsed.language as LanguageCode) ?? 'ar',
      ads: {
        ...INITIAL_SEED_STATE.ads,
        ...(parsed.ads ?? {}),
      },
    };
  } catch {
    return structuredClone(INITIAL_SEED_STATE);
  }
}

export function saveStore(state: YaliStoreState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function toPublicUser(user: UserProfile): PublicUser {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    location: user.location,
    website: user.website,
    avatarUrl: user.avatarUrl,
    avatarGradient: user.avatarGradient,
    verified: user.verified,
    isPrivateAccount: user.privacy.isPrivateAccount,
    allowMessagesFrom: user.privacy.allowMessagesFrom,
    followersCount: user.followersCount,
    followingCount: user.followingCount,
    createdAt: user.createdAt,
  };
}

export function generateSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2, 14);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Simple non-crypto fallback only for environments lacking SubtleCrypto
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

export function pickAvatarGradient(seed: string): string {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getConversationId(userA: string, userB: string): string {
  return [userA, userB].sort().join('__');
}

export function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'Y';
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}
