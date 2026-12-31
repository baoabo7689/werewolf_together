import type { GamePhase } from './gamePhase';

export interface RoomSummary {
  roomNumber: number;
  phase: GamePhase;
  onlineCount: number;
  isViewerOnline: boolean;
}
