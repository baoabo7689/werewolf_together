import { describe, expect, it } from 'vitest';
import { parsePrivateChat } from './privateChat';

const names = ['An', 'Bình Minh', 'Lan: 2'];

describe('parsePrivateChat', () => {
  it('leaves ordinary text alone', () => {
    expect(parsePrivateChat('chào An: khoẻ không', names)).toBeNull();
  });

  it('finds the recipient, ignoring case and extra spaces', () => {
    expect(parsePrivateChat('>_ bình  minh : chào', names)).toMatchObject({ recipientName: 'Bình Minh', text: 'chào' });
  });

  it('keeps colons in the text and accepts a colon in a name', () => {
    expect(parsePrivateChat('>_An: gặp lúc 9:30', names)).toMatchObject({ recipientName: 'An', text: 'gặp lúc 9:30' });
    expect(parsePrivateChat('>_Lan: 2: chào', names)).toMatchObject({ recipientName: 'Lan: 2', text: 'chào' });
  });

  it('reports the typed name when nobody has it or the colon is missing', () => {
    expect(parsePrivateChat('>_Binh: chào', names)).toMatchObject({ recipientName: null, typedName: 'Binh' });
    expect(parsePrivateChat('>_An chào', names)).toMatchObject({ recipientName: null, typedName: 'An chào' });
  });
});
