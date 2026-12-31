import { fileURLToPath } from 'node:url';

export const serverConfig = {
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? '127.0.0.1',
  webDistDir: fileURLToPath(new URL('../../web/dist', import.meta.url)),
  dataDir: fileURLToPath(new URL('../../data', import.meta.url)),
  chatLogFile: fileURLToPath(new URL('../../data/chat-log.jsonl', import.meta.url)),
  defaultSetupFile: fileURLToPath(new URL('../../data/default-setup.json', import.meta.url)),
  gamePhasesFile: fileURLToPath(new URL('../../data/phases.txt', import.meta.url)),
  roomsFile: fileURLToPath(new URL('../../data/rooms.json', import.meta.url)),
  webOrigin: process.env.WEB_ORIGIN,
  hostKeyFromEnvironment: process.env.HOST_KEY,
};
