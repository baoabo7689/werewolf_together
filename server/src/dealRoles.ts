import { randomInt } from 'node:crypto';
import type { RoleCount } from '@ww/shared';

export interface RoleDeckCard {
  card: string;
  takenBy?: string;
  isDiscarded?: boolean;
}

export function shuffledDeck(roleSetup: RoleCount[]): RoleDeckCard[] {
  const cards = roleSetup.flatMap(({ card, count }) => Array.from({ length: count }, () => card));
  const roleDeck: RoleDeckCard[] = [];
  while (cards.length > 0) roleDeck.push({ card: cards.splice(randomInt(cards.length), 1)[0]! });
  return roleDeck;
}

export function dealRemainingCards(roleDeck: RoleDeckCard[], playerNames: string[]): RoleDeckCard[] {
  const waitingNames = playerNames.filter((playerName) => !roleDeck.some(({ takenBy }) => takenBy === playerName));
  return roleDeck.map((deckCard) => (deckCard.takenBy === undefined ? { ...deckCard, takenBy: waitingNames.shift() } : deckCard));
}
