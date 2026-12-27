import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageSquarePlus, Send } from 'lucide-react';
import { formatRelativeTime, TranslationStrings } from '../i18n/translations';
import {
  Conversation,
  DirectMessage,
  PublicUser,
  SocialPost,
} from '../types';
import { Avatar } from './Avatar';
import { MediaView } from './MediaView';

interface MessagesViewProps {
  activeUserId: string | null;
  users: PublicUser[];
  usersMap: Record<string, PublicUser>;
  conversations: Conversation[];
  messages: DirectMessage[];
  postsMap: Record<string, SocialPost>;
  followingIds: string[];
  selectedConversationId: string | null;
  t: TranslationStrings;
  onSelectConversation: (conversationId: string | null) => void;
  onStartConversation: (otherUserId: string) => void;
  onSendMessage: (conversationId: string, text: string) => void;
  onOpenUser: (userId: string) => void;
  onOpenPost: (post: SocialPost) => void;
  onRequireAuth: () => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  activeUserId,
  users,
  usersMap,
  conversations,
  messages,
  postsMap,
  followingIds,
  selectedConversationId,
  t,
  onSelectConversation,
  onStartConversation,
  onSendMessage,
  onOpenUser,
  onOpenPost,
  onRequireAuth,
}) => {
  const [draft, setDraft] = useState('');
  const [showNewPicker, setShowNewPicker] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const myConversations = activeUserId
    ? [...conversations]
        .filter((c) => c.participantIds.includes(activeUserId))
        .sort((a, b) => b.updatedAt - a.updatedAt)
    : [];

  const activeConversation = myConversations.find((c) => c.id === selectedConversationId) ?? null;
  const activeMessages = activeConversation
    ? messages
        .filter((m) => m.conversationId === activeConversation.id)
        .sort((a, b) => a.createdAt - b.createdAt)
    : [];

  const otherUserId =
    activeConversation?.participantIds.find((id) => id !== activeUserId) ?? null;
  const otherUser = otherUserId ? usersMap[otherUserId] : null;

  const canMessageOther = (() => {
    if (!otherUser || !activeUserId) return true;
    if (otherUser.allowMessagesFrom === 'nobody') return false;
    if (otherUser.allowMessagesFrom === 'following') {
      return followingIds.includes(otherUser.id);
    }
    return true;
  })();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, selectedConversationId]);

  if (!activeUserId) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="text-xl font-bold text-white">{t.messagesTitle}</h1>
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

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !canMessageOther) return;
    const text = draft.trim();
    if (!text) return;
    onSendMessage(activeConversation.id, text);
    setDraft('');
  };

  const potentialContacts = users.filter((u) => u.id !== activeUserId);

  return (
    <div className="h-[calc(100dvh-64px)] md:h-[100dvh] flex overflow-hidden">
      {/* Conversations list */}
      <aside
        className={`w-full md:w-80 lg:w-96 border-e border-[#1E2D54] flex flex-col bg-[#060A18] shrink-0 ${
          activeConversation ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-[#1E2D54]">
          <h1 className="text-lg font-bold text-white">{t.messagesTitle}</h1>
          <button
            type="button"
            onClick={() => setShowNewPicker((v) => !v)}
            aria-label={t.newConversation}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] flex items-center justify-center text-white cursor-pointer"
          >
            <MessageSquarePlus className="w-5 h-5" />
          </button>
        </div>

        {showNewPicker && (
          <div className="p-3 border-b border-[#1E2D54] bg-[#0B1124] space-y-1.5 max-h-60 overflow-y-auto">
            <p className="text-xs text-[#93A4CB] px-2 pb-1">{t.newConversation}</p>
            {potentialContacts.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => {
                  onStartConversation(user.id);
                  setShowNewPicker(false);
                }}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#141F3D] transition-colors cursor-pointer"
              >
                <Avatar
                  name={user.displayName}
                  src={user.avatarUrl}
                  gradient={user.avatarGradient}
                  size="sm"
                />
                <div className="text-start min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{user.displayName}</p>
                  <p className="text-xs text-[#687AA3] truncate" dir="ltr">@{user.username}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto pb-20 md:pb-4">
          {myConversations.length === 0 ? (
            <div className="px-6 py-14 text-center space-y-3">
              <p className="text-sm text-[#93A4CB] leading-relaxed">{t.noConversations}</p>
              <button
                type="button"
                onClick={() => setShowNewPicker(true)}
                className="h-10 px-4 rounded-xl bg-[#141F3D] hover:bg-[#1E2D54] text-xs font-semibold text-white cursor-pointer"
              >
                {t.newConversation}
              </button>
            </div>
          ) : (
            myConversations.map((conv) => {
              const peerId = conv.participantIds.find((id) => id !== activeUserId);
              const peer = peerId ? usersMap[peerId] : null;
              if (!peer) return null;
              const selected = conv.id === selectedConversationId;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => onSelectConversation(conv.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 border-b border-[#141F3D] transition-colors text-start cursor-pointer ${
                    selected ? 'bg-[#0F1730]' : 'hover:bg-[#0B1124]'
                  }`}
                >
                  <Avatar
                    name={peer.displayName}
                    src={peer.avatarUrl}
                    gradient={peer.avatarGradient}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white truncate">
                        {peer.displayName}
                      </span>
                      <span className="text-[11px] text-[#687AA3] tabular-nums shrink-0">
                        {formatRelativeTime(conv.updatedAt, t)}
                      </span>
                    </div>
                    <p className="text-xs text-[#93A4CB] truncate mt-0.5">
                      {conv.lastMessageText}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Active Thread */}
      <section
        className={`flex-1 flex flex-col bg-[#060A18] min-w-0 ${
          activeConversation ? 'flex' : 'hidden md:flex'
        }`}
      >
        {!activeConversation || !otherUser ? (
          <div className="flex-1 flex items-center justify-center p-8 text-center text-[#93A4CB]">
            <p className="text-sm">{t.selectConversation}</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#1E2D54] bg-[#0B1124]">
              <button
                type="button"
                onClick={() => onSelectConversation(null)}
                aria-label={t.back}
                className="md:hidden min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#93A4CB] hover:text-white hover:bg-[#141F3D] cursor-pointer"
              >
                <ArrowRight className="w-5 h-5 ltr:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => onOpenUser(otherUser.id)}
                className="flex items-center gap-3 min-w-0 cursor-pointer text-start"
              >
                <Avatar
                  name={otherUser.displayName}
                  src={otherUser.avatarUrl}
                  gradient={otherUser.avatarGradient}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {otherUser.displayName}
                  </p>
                  <p className="text-xs text-[#93A4CB] truncate" dir="ltr">
                    @{otherUser.username}
                  </p>
                </div>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3">
              {activeMessages.map((msg) => {
                const mine = msg.senderId === activeUserId;
                const sharedPost = msg.sharedPostId ? postsMap[msg.sharedPostId] : null;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] sm:max-w-md rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        mine
                          ? 'bg-gradient-to-r from-[#2563EB] to-[#6D28D9] text-white'
                          : 'bg-[#0F1730] text-[#F1F5FF] border border-[#1E2D54]'
                      }`}
                    >
                      {sharedPost && (
                        <button
                          type="button"
                          onClick={() => onOpenPost(sharedPost)}
                          className="block w-full mb-2 rounded-xl overflow-hidden bg-black/25 text-start cursor-pointer"
                        >
                          <div className="aspect-[16/10] w-56 max-w-full overflow-hidden">
                            <MediaView
                              mediaType={sharedPost.mediaType}
                              mediaSrc={sharedPost.mediaSrc}
                              alt={sharedPost.caption}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <p className="p-2 text-xs line-clamp-2 text-white/90">
                            {sharedPost.caption}
                          </p>
                        </button>
                      )}
                      {msg.text && <p className="break-words">{msg.text}</p>}
                    </div>
                    <span className="text-[11px] text-[#687AA3] mt-1 tabular-nums px-1">
                      {formatRelativeTime(msg.createdAt, t)}
                    </span>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {canMessageOther ? (
              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 px-4 py-3 pb-20 md:pb-4 border-t border-[#1E2D54] bg-[#0B1124]"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={t.typeMessage}
                  className="flex-1 h-11 px-4 rounded-xl bg-[#060A18] border border-[#1E2D54] text-sm text-white placeholder:text-[#687AA3] focus:border-[#6366F1] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label={t.send}
                  className="min-w-[44px] h-11 px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4 rtl:rotate-180" />
                </button>
              </form>
            ) : (
              <div className="px-4 py-4 pb-20 md:pb-4 border-t border-[#1E2D54] text-center text-xs text-[#93A4CB]">
                {t.messagingBlockedByPrivacy}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};
