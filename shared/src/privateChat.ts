import { normalizePlayerName } from './login';

export const privateChatPrefix = '>_';

export interface PrivateChat {
  typedName: string;
  recipientName: string | null;
  text: string;
}

const nameKey = (name: string) => normalizePlayerName(name).toLocaleLowerCase('vi');

export const isPrivateChat = (text: string) => text.trimStart().startsWith(privateChatPrefix);

export const privateChatDraft = (recipientName: string, text = '') => `${privateChatPrefix}${recipientName}: ${text}`;

export function parsePrivateChat(rawText: string, playerNames: string[]): PrivateChat | null {
  if (!isPrivateChat(rawText)) return null;
  const nameAndText = rawText.trim().slice(privateChatPrefix.length);

  for (let colon = nameAndText.lastIndexOf(':'); colon > 0; colon = nameAndText.lastIndexOf(':', colon - 1)) {
    const typedName = normalizePlayerName(nameAndText.slice(0, colon));
    const recipientName = playerNames.find((playerName) => nameKey(playerName) === nameKey(typedName));
    if (recipientName !== undefined) return { typedName, recipientName, text: nameAndText.slice(colon + 1).trim() };
  }
  return { typedName: normalizePlayerName(nameAndText.split(':')[0] ?? ''), recipientName: null, text: '' };
}
