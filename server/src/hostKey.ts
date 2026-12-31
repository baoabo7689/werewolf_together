import { randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export function loadOrCreateHostKey(dataDir: string, keyFromEnvironment: string | undefined): string {
  if (keyFromEnvironment) return keyFromEnvironment;

  const keyFile = path.join(dataDir, 'host-key.txt');
  if (existsSync(keyFile)) return readFileSync(keyFile, 'utf8').trim();

  const newKey = randomBytes(18).toString('base64url');
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(keyFile, newKey, 'utf8');
  return newKey;
}

export function isHostKey(candidate: string | null, hostKey: string): boolean {
  if (!candidate) return false;
  const candidateBytes = Buffer.from(candidate);
  const hostKeyBytes = Buffer.from(hostKey);
  return candidateBytes.length === hostKeyBytes.length && timingSafeEqual(candidateBytes, hostKeyBytes);
}
