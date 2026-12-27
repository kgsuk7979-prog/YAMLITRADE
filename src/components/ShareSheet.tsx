import React from 'react';
import { Copy, Send, X } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { PublicUser, SocialPost } from '../types';
import { Avatar } from './Avatar';

interface ShareSheetProps {
  post: SocialPost | null;
  users: PublicUser[];
  activeUserId: string | null;
  t: TranslationStrings;
  onClose: () => void;
  onCopyLink: (post: SocialPost) => void;
  onShareToUser: (post: SocialPost, recipientId: string) => void;
}

export const ShareSheet: React.FC<ShareSheetProps> = ({
  post,
  users,
  activeUserId,
  t,
  onClose,
  onCopyLink,
  onShareToUser,
}) => {
  if (!post) return null;

  const recipients = users.filter((u) => u.id !== activeUserId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.share}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#0B1124] border border-[#1E2D54] p-5 pb-safe animate-sheet-up sm:animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#2B3F70] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-white">{t.share}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#93A4CB] hover:text-white hover:bg-[#141F3D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onCopyLink(post);
            onClose();
          }}
          className="w-full h-12 px-4 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer mb-4"
        >
          <Copy className="w-4 h-4 text-[#6366F1]" />
          <span>{t.copyLink}</span>
        </button>

        <p className="text-xs text-[#93A4CB] mb-3">{t.shareViaMessage}</p>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {recipients.map((user) => (
            <button
              key={user.id}
              type="button"
              onClick={() => {
                onShareToUser(post, user.id);
                onClose();
              }}
              className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#141F3D] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  name={user.displayName}
                  src={user.avatarUrl}
                  gradient={user.avatarGradient}
                  size="sm"
                />
                <div className="text-start min-w-0">
                  <p className="text-sm font-semibold text-[#F1F5FF] truncate">{user.displayName}</p>
                  <p className="text-xs text-[#687AA3] truncate" dir="ltr">@{user.username}</p>
                </div>
              </div>
              <Send className="w-4 h-4 text-[#6366F1] shrink-0 rtl:rotate-180" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
