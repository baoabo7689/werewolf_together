import { describe, expect, it } from 'vitest';
import { normalizePlayerName, parseRoomNumber, validateLoginForm, type LoginForm } from './login';

const validForm: LoginForm = { playerName: 'Bảo', password: 'secret', roomNumber: '1', asModerator: false, hostKey: null };

describe('validateLoginForm', () => {
  it('accepts a complete form', () => {
    expect(validateLoginForm(validForm)).toBeNull();
  });

  it('rejects a blank or too long name', () => {
    expect(validateLoginForm({ ...validForm, playerName: '   ' })).toBe('invalidName');
    expect(validateLoginForm({ ...validForm, playerName: 'x'.repeat(21) })).toBe('invalidName');
  });

  it('rejects an empty password', () => {
    expect(validateLoginForm({ ...validForm, password: '' })).toBe('invalidPassword');
  });

  it('rejects a room that is not 1 to 9999', () => {
    expect(validateLoginForm({ ...validForm, roomNumber: '0' })).toBe('invalidRoom');
    expect(validateLoginForm({ ...validForm, roomNumber: '10000' })).toBe('invalidRoom');
    expect(validateLoginForm({ ...validForm, roomNumber: 'abc' })).toBe('invalidRoom');
  });
});

describe('normalizePlayerName', () => {
  it('trims and collapses spaces', () => {
    expect(normalizePlayerName('  Nguyễn   Bảo ')).toBe('Nguyễn Bảo');
  });
});

describe('parseRoomNumber', () => {
  it('reads a padded room number', () => {
    expect(parseRoomNumber(' 007 ')).toBe(7);
  });
});
