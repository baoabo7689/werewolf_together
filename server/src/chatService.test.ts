import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chatHistoryLimit, chatTextMaxLength } from '@ww/shared';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { chatAudienceFor, type ChatRule } from './chatRules';
import { ChatService } from './chatService';

const members = ['An', 'Binh', 'Chi'].map((playerName) => ({ playerName, isModerator: playerName === 'Chi' }));
let folder: string;
let logFile: string;

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'ww-chat-'));
  logFile = path.join(folder, 'chat-log.jsonl');
});
afterEach(() => rmSync(folder, { recursive: true }));

const newService = (rule: ChatRule = chatAudienceFor) => new ChatService(logFile, rule);
const textsFor = (service: ChatService, playerName: string, roomNumber = 1) =>
  service.historyFor(roomNumber, playerName).map(({ text }) => text);

describe('ChatService', () => {
  it('gives a public message to everyone in that room only', () => {
    const service = newService();
    expect(service.send(1, 'An', members, ' chào ')).toMatchObject({ ok: true, audience: 'everyone' });
    expect(textsFor(service, 'Binh')).toEqual(['chào']);
    expect(textsFor(service, 'Binh', 2)).toEqual([]);
  });

  it('gives a restricted message only to its audience and the sender', () => {
    const service = newService(() => ['Chi']);
    expect(service.send(1, 'An', members, 'bí mật')).toMatchObject({ ok: true, audience: ['An', 'Chi'] });
    expect(textsFor(service, 'An')).toEqual(['bí mật']);
    expect(textsFor(service, 'Chi')).toEqual(['bí mật']);
    expect(textsFor(service, 'Binh')).toEqual([]);
  });

  it('gives a private message only to the sender and the recipient', () => {
    const service = newService();
    expect(service.send(1, 'An', members, '>_binh: bí mật')).toMatchObject({
      ok: true,
      audience: ['An', 'Binh'],
      message: { recipientName: 'Binh', text: 'bí mật' },
    });
    expect(textsFor(service, 'An')).toEqual(['bí mật']);
    expect(textsFor(service, 'Binh')).toEqual(['bí mật']);
    expect(textsFor(service, 'Chi')).toEqual([]);
    expect(JSON.parse(readFileSync(logFile, 'utf8'))).toMatchObject({ audience: ['An', 'Binh'], text: 'bí mật' });
  });

  it('refuses a private message with a wrong name, to oneself or without text', () => {
    const service = newService();
    const errorOf = (text: string) => {
      const delivery = service.send(1, 'An', members, text);
      return delivery.ok ? null : delivery.error;
    };
    expect(['>_Bin: x', '>_Binh x', '>_An: x', '>_Binh: '].map(errorOf)).toEqual([
      'unknownRecipient',
      'unknownRecipient',
      'privateToSelf',
      'emptyText',
    ]);
    expect(service.historyFor(1, 'Chi')).toEqual([]);
  });

  it('refuses a private message the rule does not allow', () => {
    expect(newService(() => ['Chi']).send(1, 'An', members, '>_Binh: x')).toEqual({ ok: false, error: 'notAllowedToChat' });
    expect(newService(() => null).send(1, 'An', members, '>_Binh: x')).toEqual({ ok: false, error: 'notAllowedToChat' });
  });

  it('lets the sender or the moderator remove a message they can see', () => {
    const service = newService();
    const [an, binh, chi] = members;
    const idOf = (text: string) => {
      const delivery = service.send(1, 'An', members, text);
      return delivery.ok ? delivery.message.id : '';
    };
    const first = idOf('một');
    const second = idOf('hai');
    const secret = idOf('>_Binh: bí mật');

    expect(service.remove(1, binh!, first)).toBeNull();
    expect(service.remove(2, an!, first)).toBeNull();
    expect(service.remove(1, chi!, secret)).toBeNull();
    expect(service.remove(1, binh!, secret)).toBeNull();
    expect(textsFor(service, 'Binh')).toEqual(['một', 'hai', 'bí mật']);

    expect(service.remove(1, an!, first)).toBe('everyone');
    expect(service.remove(1, chi!, second)).toBe('everyone');
    expect(service.remove(1, an!, secret)).toEqual(['An', 'Binh']);
    expect(service.remove(1, an!, secret)).toBeNull();
    expect(textsFor(service, 'Binh')).toEqual([]);

    const logLines = readFileSync(logFile, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    expect(logLines).toHaveLength(6);
    expect(logLines[4]).toMatchObject({ removedId: second, removedBy: 'Chi' });
  });

  it('refuses the sender when the rule returns null', () => {
    const service = newService(({ sender }) => (sender.isModerator ? 'everyone' : null));
    expect(service.send(1, 'An', members, 'x')).toEqual({ ok: false, error: 'notAllowedToChat' });
    expect(service.send(1, 'Chi', members, 'x').ok).toBe(true);
  });

  it('refuses strangers and invalid text', () => {
    const service = newService();
    expect(service.send(1, 'La', members, 'x')).toEqual({ ok: false, error: 'notInRoom' });
    expect(service.send(1, 'An', members, '  ')).toEqual({ ok: false, error: 'emptyText' });
    expect(service.send(1, 'An', members, undefined)).toEqual({ ok: false, error: 'emptyText' });
    expect(service.send(1, 'An', members, 'x'.repeat(chatTextMaxLength + 1))).toEqual({ ok: false, error: 'textTooLong' });
    expect(service.historyFor(1, 'An')).toEqual([]);
  });

  it('writes one line per message, with the room and the audience', () => {
    const service = newService(() => ['Chi']);
    service.send(1, 'An', members, 'dòng 1\ndòng 2');
    service.send(3, 'Binh', members, 'tiếp');
    const entries = readFileSync(logFile, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    expect(entries).toMatchObject([
      { roomNumber: 1, senderName: 'An', audience: ['An', 'Chi'], text: 'dòng 1\ndòng 2' },
      { roomNumber: 3, senderName: 'Binh', audience: ['Binh', 'Chi'], text: 'tiếp' },
    ]);
  });

  it('returns only the latest messages', () => {
    const service = newService();
    for (let index = 0; index <= chatHistoryLimit; index++) service.send(1, 'An', members, `m${index}`);
    expect(textsFor(service, 'An')).toHaveLength(chatHistoryLimit);
    expect(textsFor(service, 'An')[0]).toBe('m1');
  });
});
