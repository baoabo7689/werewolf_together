import { isGameStarted, type GamePhase, type RoomMember, type RoomSeats } from '@ww/shared';

export type ChatAudience = 'everyone' | string[];

export interface ChatContext {
  roomNumber: number;
  sender: RoomMember;
  members: RoomMember[];
  recipientName?: string;
  phase: GamePhase;
  seats: RoomSeats;
  calledNames: string[];
}

export type ChatRule = (context: ChatContext) => ChatAudience | null;

export const chatAudienceFor: ChatRule = ({ sender, members, recipientName, phase, seats, calledNames }) => {
  if (sender.isModerator) return phase.nightStep && !recipientName ? calledNames : 'everyone';
  if (isGameStarted(phase) && !seats.includes(sender.playerName)) return null;
  if (phase.nightStep) {
    if (!calledNames.includes(sender.playerName)) return null;
    const moderatorNames = members.filter((member) => member.isModerator).map((member) => member.playerName);
    return [...calledNames, ...moderatorNames];
  }
  return phase.dayStep === 'defense' && phase.accusedName !== sender.playerName ? null : 'everyone';
};
