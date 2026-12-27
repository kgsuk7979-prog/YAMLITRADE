import React from 'react';
import {
  CheckCheck,
  Heart,
  MessageCircle,
  Send,
  Share2,
  UserPlus,
} from 'lucide-react';
import { formatRelativeTime, TranslationStrings } from '../i18n/translations';
import { AppNotification, PublicUser, SocialPost } from '../types';
import { Avatar } from './Avatar';

interface NotificationsViewProps {
  activeUserId: string | null;
  notifications: AppNotification[];
  usersMap: Record<string, PublicUser>;
  postsMap: Record<string, SocialPost>;
  t: TranslationStrings;
  onMarkAllRead: () => void;
  onNotificationClick: (notif: AppNotification) => void;
  onRequireAuth: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  activeUserId,
  notifications,
  usersMap,
  postsMap,
  t,
  onMarkAllRead,
  onNotificationClick,
  onRequireAuth,
}) => {
  if (!activeUserId) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="text-xl font-bold text-white">{t.notificationsTitle}</h1>
        <p className="text-sm text-[#93A4CB] leading-relaxed">{t.authPromptDesc}</p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-sm font-semibold cursor-pointer"
        >
          {t.signIn}
        </button>
      </div>
    );
  }

  const items = [...notifications]
    .filter((n) => n.recipientId === activeUserId)
    .sort((a, b) => b.createdAt - a.createdAt);

  const hasUnread = items.some((n) => !n.read);

  const getLabel = (type: AppNotification['type']) => {
    switch (type) {
      case 'like':
        return t.notifLiked;
      case 'comment':
        return t.notifCommented;
      case 'follow':
        return t.notifFollowed;
      case 'message':
        return t.notifMessaged;
      case 'share':
        return t.notifShared;
    }
  };

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-rose-400" />;
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-[#60A5FA]" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-[#A78BFA]" />;
      case 'message':
        return <Send className="w-4 h-4 text-[#60A5FA]" />;
      case 'share':
        return <Share2 className="w-4 h-4 text-[#818CF8]" />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-28 md:pb-10">
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1 className="text-2xl font-bold text-white">{t.notificationsTitle}</h1>
        {hasUnread && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] text-xs font-semibold text-[#F1F5FF] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <CheckCheck className="w-4 h-4 text-[#6366F1]" />
            <span>{t.markAllRead}</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] px-6 py-14 text-center">
          <p className="text-sm text-[#93A4CB]">{t.noNotifications}</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0B1124] border border-[#1E2D54] divide-y divide-[#141F3D] overflow-hidden">
          {items.map((notif) => {
            const actor = usersMap[notif.actorId];
            const post = notif.postId ? postsMap[notif.postId] : null;
            return (
              <button
                key={notif.id}
                type="button"
                onClick={() => onNotificationClick(notif)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-start transition-colors cursor-pointer ${
                  notif.read ? 'hover:bg-[#0F1730]' : 'bg-[#121D3A]/70 hover:bg-[#172549]'
                }`}
              >
                <Avatar
                  name={actor?.displayName ?? 'User'}
                  src={actor?.avatarUrl}
                  gradient={actor?.avatarGradient}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#F1F5FF] leading-snug">
                    <span className="font-semibold">{actor?.displayName ?? notif.actorId}</span>{' '}
                    <span className="text-[#CBD5F5]">{getLabel(notif.type)}</span>
                  </p>
                  {notif.previewText && (
                    <p className="text-xs text-[#93A4CB] truncate mt-0.5">{notif.previewText}</p>
                  )}
                  <span className="text-[11px] text-[#687AA3] tabular-nums">
                    {formatRelativeTime(notif.createdAt, t)}
                  </span>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  {post && post.mediaType === 'image' && (
                    <img
                      src={post.mediaSrc}
                      alt=""
                      className="w-11 h-11 rounded-lg object-cover border border-[#1E2D54]"
                    />
                  )}
                  {getIcon(notif.type)}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
