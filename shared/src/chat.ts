export const chatTextMaxLength = 300;
export const chatHistoryLimit = 100;

export type ChatError =
  | 'notInRoom'
  | 'emptyText'
  | 'textTooLong'
  | 'notAllowedToChat'
  | 'unknownRecipient'
  | 'privateToSelf'
  | 'deadPlayer';

export interface ChatMessage {
  id: string;
  sentAt: number;
  senderName: string;
  recipientName?: string;
  nightStep?: string;
  isAutomatic?: boolean;
  text: string;
}

export type SendChatResult = { ok: true } | { ok: false; error: ChatError };

export const canRemoveMessage = (message: ChatMessage, playerName: string, isModerator: boolean) =>
  isModerator || message.senderName === playerName;

export function validateChatText(text: string): ChatError | null {
  if (text.trim().length === 0) return 'emptyText';
  if (text.trim().length > chatTextMaxLength) return 'textTooLong';
  return null;
}
