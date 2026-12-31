import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import {
  canRemoveMessage,
  chatTextMaxLength,
  isPrivateChat,
  parsePrivateChat,
  privateChatDraft,
  validateChatText,
  type ChatError,
  type ChatMessage,
} from '@ww/shared';
import { ContextMenu } from './ContextMenu';
import { socket } from './socket';

const chatErrorMessages: Record<ChatError, string> = {
  notInRoom: 'Bạn chưa ở trong phòng, hãy tải lại trang.',
  emptyText: 'Hãy nhập nội dung.',
  textTooLong: `Tin nhắn dài tối đa ${chatTextMaxLength} ký tự.`,
  notAllowedToChat: 'Lúc này bạn không được chat.',
  unknownRecipient: 'Không tìm thấy người nhận trong phòng.',
  privateToSelf: 'Không thể chat riêng với chính mình.',
  deadPlayer: 'Bạn đã chết, không thể chat.',
};
const bottomTolerancePx = 40;

const timeOf = (sentAt: number) => new Date(sentAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

export interface PrivateChatRequest {
  recipientName: string;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  playerName: string;
  isModerator: boolean;
  mutedReason: string | null;
  isConnected: boolean;
  privateChatRequest: PrivateChatRequest | null;
}

export function ChatPanel({ messages, playerName, isModerator, mutedReason, isConnected, privateChatRequest }: ChatPanelProps) {
  const [draftText, setDraftText] = useState('');
  const [chatError, setChatError] = useState<string | null>(null);
  const [openMessage, setOpenMessage] = useState<{ id: string; anchor: DOMRect } | null>(null);
  const closeMenu = useCallback(() => setOpenMessage(null), []);
  const chosenMessage = messages.find((message) => message.id === openMessage?.id);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageListRef = useRef<HTMLOListElement>(null);
  const isAtBottom = useRef(true);

  const keepAtBottom = () => {
    const messageList = messageListRef.current;
    if (messageList && isAtBottom.current) messageList.scrollTop = messageList.scrollHeight;
  };

  useLayoutEffect(keepAtBottom, [messages]);

  useEffect(() => {
    const messageList = messageListRef.current;
    if (!messageList) return;
    const resizeObserver = new ResizeObserver(keepAtBottom);
    resizeObserver.observe(messageList);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!privateChatRequest) return;
    setChatError(null);
    setDraftText((current) => privateChatDraft(privateChatRequest.recipientName, isPrivateChat(current) ? '' : current));
    inputRef.current?.focus();
  }, [privateChatRequest]);

  const errorMessageFor = (error: ChatError) => {
    if (error !== 'unknownRecipient') return chatErrorMessages[error];
    return `Không có ai tên "${parsePrivateChat(draftText, [])?.typedName}" trong phòng. Kiểm tra lại tên và dấu hai chấm.`;
  };

  const rememberScrollPosition = () => {
    const messageList = messageListRef.current;
    if (!messageList || messageList.clientHeight === 0) return;
    const distanceToBottom = messageList.scrollHeight - messageList.scrollTop - messageList.clientHeight;
    isAtBottom.current = distanceToBottom < bottomTolerancePx;
  };

  const openMenu = (event: MouseEvent, messageId: string) => {
    if (event.type === 'click' && window.getSelection()?.isCollapsed === false) return;
    event.preventDefault();
    setOpenMessage({ id: messageId, anchor: new DOMRect(event.clientX, event.clientY) });
  };

  const messageMenuProps = (message: ChatMessage) => {
    if (!canRemoveMessage(message, playerName, isModerator)) return {};
    const open = (event: MouseEvent) => openMenu(event, message.id);
    return { 'data-has-menu': true, onClick: open, onContextMenu: open };
  };

  const sendMessage = (event: FormEvent) => {
    event.preventDefault();
    const textError = validateChatText(draftText);
    if (textError) {
      setChatError(textError === 'emptyText' ? null : errorMessageFor(textError));
      return;
    }
    isAtBottom.current = true;
    socket.emit('sendChat', draftText, (result) => {
      setChatError(result.ok ? null : errorMessageFor(result.error));
      if (result.ok) setDraftText((current) => (current === draftText ? '' : current));
    });
  };

  return (
    <section className="panel chat-panel">
      <h2>Chat</h2>
      <ol className="chat-messages" ref={messageListRef} onScroll={rememberScrollPosition} role="log">
        {messages.length === 0 && <li className="muted">Chưa có tin nhắn.</li>}
        {messages.map((message) => (
          <li key={message.id} className={message.recipientName || message.nightStep ? 'private' : undefined} {...messageMenuProps(message)}>
            <time className="muted">{timeOf(message.sentAt)}</time>{' '}
            <span className={message.senderName === playerName ? 'chat-sender own' : 'chat-sender'}>
              {message.senderName}
              {message.recipientName && ` → ${message.recipientName} (riêng)`}
              {message.isAutomatic ? ' (Quản trò)' : message.nightStep && ` (${message.nightStep})`}:
            </span>{' '}
            <span className="chat-text">{message.text}</span>
          </li>
        ))}
      </ol>
      {openMessage && chosenMessage && (
        <ContextMenu
          key={openMessage.id}
          label="Tin nhắn"
          anchor={openMessage.anchor}
          items={[{ label: 'Xóa', isEnabled: isConnected, action: () => socket.emit('removeChatMessage', openMessage.id) }]}
          onClose={closeMenu}
        >
          {null}
        </ContextMenu>
      )}
      {chatError && <p className="form-error">{chatError}</p>}
      {isPrivateChat(draftText) && (
        <p className="chat-guide">
          Chat riêng: nhập <code>&gt;_Tên: nội dung</code> rồi bấm Gửi. Chỉ bạn và người đó thấy.
        </p>
      )}
      <form className="chat-form" onSubmit={sendMessage}>
        <input
          ref={inputRef}
          aria-label="Tin nhắn"
          placeholder={mutedReason ?? 'Nhập tin nhắn…'}
          disabled={mutedReason !== null}
          autoComplete="off"
          maxLength={chatTextMaxLength}
          value={mutedReason === null ? draftText : ''}
          onChange={(event) => setDraftText(event.target.value)}
        />
        <button type="submit" disabled={!isConnected || mutedReason !== null}>
          Gửi
        </button>
      </form>
    </section>
  );
}
