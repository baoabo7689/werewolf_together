const sessionTokenKey = 'ww.sessionToken';
const hostKeyKey = 'ww.hostKey';
const lastLoginKey = 'ww.lastLogin';

export interface LastLogin {
  playerName: string;
  roomNumber: string;
}

export const storedKeys = {
  readSessionToken: () => sessionStorage.getItem(sessionTokenKey),
  saveSessionToken: (token: string) => sessionStorage.setItem(sessionTokenKey, token),
  clearSessionToken: () => sessionStorage.removeItem(sessionTokenKey),

  readHostKey: () => localStorage.getItem(hostKeyKey),
  saveHostKey: (hostKey: string) => localStorage.setItem(hostKeyKey, hostKey),
  clearHostKey: () => localStorage.removeItem(hostKeyKey),

  readLastLogin: (): LastLogin | null => {
    const saved = localStorage.getItem(lastLoginKey);
    return saved ? (JSON.parse(saved) as LastLogin) : null;
  },
  saveLastLogin: (lastLogin: LastLogin) => localStorage.setItem(lastLoginKey, JSON.stringify(lastLogin)),
};

export function takeHostKeyFromUrl(): void {
  const url = new URL(window.location.href);
  const hostKeyInUrl = url.searchParams.get('host');
  if (!hostKeyInUrl) return;
  storedKeys.saveHostKey(hostKeyInUrl);
  url.searchParams.delete('host');
  window.history.replaceState(null, '', url);
}
