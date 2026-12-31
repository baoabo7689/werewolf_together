import type { ClientToServerEvents, ServerToClientEvents } from '@ww/shared';
import { io, type Socket } from 'socket.io-client';

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const serverUrl = import.meta.env.VITE_SERVER_URL || window.location.origin;

export const socket: GameSocket = io(serverUrl, { autoConnect: false });
