import { expect, it } from 'vitest';
import { chatAudienceFor, type ChatContext } from './chatRules';

const members = ['Thu', 'An', 'Binh', 'Chi'].map((playerName) => ({ playerName, isModerator: playerName === 'Thu' }));
const audienceOf = (senderName: string, context: Partial<ChatContext>) =>
  chatAudienceFor({
    roomNumber: 1,
    sender: members.find(({ playerName }) => playerName === senderName)!,
    members,
    phase: { isNight: false, dayNumber: 1, dayStep: 'morning' },
    seats: ['An', 'Binh', null],
    calledNames: [],
    ...context,
  });

it('lets everyone chat during the day', () => {
  expect(audienceOf('An', {})).toBe('everyone');
});

it('lets waiting players only read while a game is running', () => {
  expect(audienceOf('Chi', {})).toBeNull();
  expect(audienceOf('Chi', { recipientName: 'Thu' })).toBeNull();
  expect(audienceOf('Chi', { phase: { isNight: false, dayNumber: 0 } })).toBe('everyone');
});

it('keeps a night step between the called players and the moderator', () => {
  const night = { phase: { isNight: true, dayNumber: 1, nightStep: 'Bầy Sói' }, calledNames: ['An', 'Binh'] };
  expect(audienceOf('An', night)).toEqual(['An', 'Binh', 'Thu']);
  expect(audienceOf('Thu', night)).toEqual(['An', 'Binh']);
  expect(audienceOf('Chi', night)).toBeNull();
  expect(audienceOf('Thu', { ...night, recipientName: 'Chi' })).toBe('everyone');
});

it('lets only the accused and the moderator chat during the defense', () => {
  const defense = { phase: { isNight: false, dayNumber: 1, dayStep: 'defense' as const, accusedName: 'An' } };
  expect(['An', 'Binh', 'Thu'].map((name) => audienceOf(name, defense))).toEqual(['everyone', null, 'everyone']);
});
