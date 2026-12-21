// Private progress stays in this tab. A shared URL opens the same setup for a new player.
export function readRound<T>(key: string): T | null {
  try { return JSON.parse(sessionStorage.getItem("mobic.round." + key) || "null"); }
  catch { return null; }
}
export function saveRound(key: string, data: unknown) {
  try {
    const name = "mobic.round." + key;
    const index = "mobic.roundIndex";
    const keys: string[] = JSON.parse(sessionStorage.getItem(index) || "[]");
    if (!keys.includes(name)) {
      keys.push(name);
      while (keys.length > 30) sessionStorage.removeItem(keys.shift()!);
      sessionStorage.setItem(index, JSON.stringify(keys));
    }
    sessionStorage.setItem(name, JSON.stringify(data));
  } catch { /* Quotas and private browsing must not prevent play. */ }
}
