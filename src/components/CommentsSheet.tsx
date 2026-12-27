import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { formatRelativeTime, TranslationStrings } from '../i18n/translations';
import { PublicUser, SocialPost } from '../types';
import { Avatar } from './Avatar';

interface CommentsSheetProps {
  post: SocialPost | null;
  usersMap: Record<string, PublicUser>;
  activeUserId: string | null;
  t: TranslationStrings;
  onClose: () => void;
  onAddComment: (postId: string, text: string) => void;
  onOpenUser: (userId: string) => void;
  onRequireAuth: () => void;
}

export const CommentsSheet: React.FC<CommentsSheetProps> = ({
  post,
  usersMap,
  activeUserId,
  t,
  onClose,
  onAddComment,
  onOpenUser,
  onRequireAuth,
}) => {
  const [text, setText] = useState('');

  if (!post) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) {
      onRequireAuth();
      return;
    }
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.commentsTitle}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[82dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#0B1124] border border-[#1E2D54] animate-sheet-up sm:animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#2B3F70] rounded-full mx-auto mt-3 sm:hidden" />

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1E2D54]">
          <h3 className="text-base font-semibold text-white">
            {t.commentsTitle}{' '}
            <span className="text-xs font-mono tabular-nums text-[#93A4CB]">
              ({post.comments.length})
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#93A4CB] hover:text-white hover:bg-[#141F3D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {post.comments.length === 0 ? (
            <p className="text-sm text-[#93A4CB] text-center py-8">{t.noComments}</p>
          ) : (
            post.comments.map((comment) => {
              const author = usersMap[comment.authorId];
              return (
                <div key={comment.id} className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenUser(comment.authorId);
                    }}
                    className="cursor-pointer shrink-0"
                  >
                    <Avatar
                      name={author?.displayName ?? 'User'}
                      src={author?.avatarUrl}
                      gradient={author?.avatarGradient}
                      size="sm"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenUser(comment.authorId);
                        }}
                        className="font-semibold text-[#F1F5FF] hover:text-[#6366F1] transition-colors cursor-pointer truncate"
                      >
                        {author?.displayName ?? comment.authorId}
                      </button>
                      <span aria-hidden="true" className="text-[#687AA3]">·</span>
                      <span className="text-[#687AA3] tabular-nums shrink-0">
                        {formatRelativeTime(comment.createdAt, t)}
                      </span>
                    </div>
                    <p className="text-sm text-[#DCE5FA] mt-1 leading-relaxed break-words">
                      {comment.text}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {post.allowComments && (
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-4 py-3 pb-safe border-t border-[#1E2D54] bg-[#0B1124] rounded-b-3xl"
          >
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.writeComment}
              className="flex-1 h-11 px-4 rounded-xl bg-[#060A18] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              aria-label={t.postComment}
              className="min-w-[44px] h-11 px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4 rtl:rotate-180" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
