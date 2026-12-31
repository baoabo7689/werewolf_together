import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { GamePhase, RoleCount, RoleRecord, RoomSeats } from '@ww/shared';
import type { RoleDeckCard } from './dealRoles';

export interface StoredPlayer {
  playerName: string;
  passwordSalt: string;
  passwordHash: string;
  token: string;
}

export interface StoredRoom {
  roomNumber: number;
  phase: GamePhase;
  votes?: [voterName: string, vote: string][];
  seats?: RoomSeats;
  roleSetup?: RoleCount[];
  roleDeck?: RoleDeckCard[];
  roleHistory?: RoleRecord[];
  moderatorName: string | null;
  players: StoredPlayer[];
}

export class RoomStore {
  constructor(private readonly roomsFile: string) {}

  load(): StoredRoom[] {
    if (!existsSync(this.roomsFile)) return [];
    return JSON.parse(readFileSync(this.roomsFile, 'utf8')) as StoredRoom[];
  }

  save(rooms: StoredRoom[]): void {
    const temporaryFile = `${this.roomsFile}.tmp`;
    try {
      mkdirSync(path.dirname(this.roomsFile), { recursive: true });
      writeFileSync(temporaryFile, JSON.stringify(rooms, null, 2), 'utf8');
      renameSync(temporaryFile, this.roomsFile);
    } catch (error) {
      console.error('Could not save the rooms', error);
    }
  }
}
