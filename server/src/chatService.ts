import { randomUUID } from 'node:crypto';
import { appendFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import {
  canRemoveMessage,
  chatHistoryLimit,
  parsePrivateChat,
  validateChatText,
  waitingPhase,
  type ChatError,
  type ChatMessage,
  type RoomMember,
} from '@ww/shared';
import type { ChatAudience, ChatContext, ChatRule } from './chatRules';

const keptEntriesPerRoom = 1000;

interface ChatLogEntry {
  message: ChatMessage;
  audience: ChatAudience;
}

const canSee = ({ audience }: ChatLogEntry, playerName: string) =>
  audience === 'everyone' || audience.includes(playerName);

type ChatDelivery = ({ ok: true } & ChatLogEntry) | { ok: false; error: ChatError };

export class ChatService {
  private readonly entriesByRoom = new Map<number, ChatLogEntry[]>();

  constructor(
    private readonly logFile: string,
    private readonly audienceFor: ChatRule,
  ) {}

  send(
    roomNumber: number,
    senderName: string,
    members: RoomMember[],
    rawText: unknown,
    game: Pick<ChatContext, 'phase' | 'seats' | 'calledNames'> = { phase: waitingPhase, seats: [], calledNames: [] },
  ): ChatDelivery {
    const sender = members.find((member) => member.playerName === senderName);
    if (!sender) return { ok: false, error: 'notInRoom' };
    if (typeof rawText !== 'string') return { ok: false, error: 'emptyText' };
    const textError = validateChatText(rawText);
    if (textError) return { ok: false, error: textError };

    const privateChat = parsePrivateChat(
      rawText,
      members.map((member) => member.playerName),
    );
    if (privateChat?.recipientName === null) return { ok: false, error: 'unknownRecipient' };
    if (privateChat?.recipientName === senderName) return { ok: false, error: 'privateToSelf' };
    if (privateChat?.text === '') return { ok: false, error: 'emptyText' };
    const recipientName = privateChat?.recipientName;

    const allowedAudience = this.audienceFor({ roomNumber, sender, members, recipientName, ...game });
    if (allowedAudience === null) return { ok: false, error: 'notAllowedToChat' };
    if (recipientName && allowedAudience !== 'everyone' && !allowedAudience.includes(recipientName)) {
      return { ok: false, error: 'notAllowedToChat' };
    }

    const listeners = recipientName ? [recipientName] : allowedAudience;
    const audience = listeners === 'everyone' ? listeners : [...new Set([senderName, ...listeners])];
    const text = privateChat?.text ?? rawText.trim();
    const nightStep = recipientName ? undefined : game.phase.nightStep;
    const message = this.deliver(roomNumber, { senderName, recipientName, nightStep, text }, audience);
    return { ok: true, message, audience };
  }

  deliver(roomNumber: number, content: Omit<ChatMessage, 'id' | 'sentAt'>, audience: ChatAudience): ChatMessage {
    const message = { id: randomUUID(), sentAt: Date.now(), ...content };
    this.remember(roomNumber, { message, audience });
    this.writeToLogFile(roomNumber, { message, audience });
    return message;
  }

  remove(roomNumber: number, remover: RoomMember, messageId: string): ChatAudience | null {
    const { playerName, isModerator } = remover;
    const entries = this.entriesByRoom.get(roomNumber) ?? [];
    const entry = entries.find(({ message }) => message.id === messageId);
    if (!entry || !canSee(entry, playerName) || !canRemoveMessage(entry.message, playerName, isModerator)) return null;

    entries.splice(entries.indexOf(entry), 1);
    this.appendToLogFile({ time: new Date().toISOString(), roomNumber, removedId: messageId, removedBy: playerName });
    return entry.audience;
  }

  historyFor(roomNumber: number, playerName: string): ChatMessage[] {
    return (this.entriesByRoom.get(roomNumber) ?? [])
      .filter((entry) => canSee(entry, playerName))
      .slice(-chatHistoryLimit)
      .map(({ message }) => message);
  }

  forgetRoom(roomNumber: number): void {
    this.entriesByRoom.delete(roomNumber);
  }

  private remember(roomNumber: number, entry: ChatLogEntry): void {
    const entries = this.entriesByRoom.get(roomNumber) ?? [];
    entries.push(entry);
    if (entries.length > keptEntriesPerRoom) entries.shift();
    this.entriesByRoom.set(roomNumber, entries);
  }

  private writeToLogFile(roomNumber: number, { message, audience }: ChatLogEntry): void {
    const { id, sentAt, senderName, text } = message;
    this.appendToLogFile({ time: new Date(sentAt).toISOString(), roomNumber, senderName, audience, text, id });
  }

  private appendToLogFile(record: object): void {
    try {
      mkdirSync(path.dirname(this.logFile), { recursive: true });
      appendFileSync(this.logFile, `${JSON.stringify(record)}\n`, 'utf8');
    } catch (error) {
      console.error('Could not write the chat log', error);
    }
  }
}
