/** Who may join a room. Pure, so it is tested without the Workers runtime. */

export type Role = "host" | "guest";

export interface Member {
  role: Role;
  /** A random id each device keeps for the session, so a reconnect replaces its own old socket */
  id: string;
}

export type JoinDecision = { ok: true; replace: string[] } | { ok: false; reason: "taken" | "full" | "nohost" };

/**
 * One host and one guest per room.
 * - A device coming back (same id) replaces its old socket, which may not have noticed it dropped.
 * - A second host means the code is in use: the host picks another code.
 * - A guest needs a host to be waiting, unless it is rejoining a game already under way.
 */
export function decideJoin(members: Member[], role: Role, id: string, rejoin: boolean): JoinDecision {
  const mine = members.filter((m) => m.id === id).map((m) => m.id);
  const others = members.filter((m) => m.id !== id);
  if (others.some((m) => m.role === role)) return { ok: false, reason: role === "host" ? "taken" : "full" };
  if (role === "guest" && !rejoin && !others.some((m) => m.role === "host")) return { ok: false, reason: "nohost" };
  return { ok: true, replace: mine };
}

/** Room names in the address: a game id, and a four-letter picture code or a ten-character invite. */
export const validRoom = (game: string, code: string) => /^[a-z0-9-]{1,32}$/.test(game) && (/^[a-l]{4}$/.test(code) || /^[a-z0-9]{10}$/.test(code));

export const validId = (id: string) => /^[A-Za-z0-9_-]{6,40}$/.test(id);

/** The Pages site and local development may connect; nothing else. */
export function originAllowed(origin: string | null, allowed: string[]): boolean {
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname;
    if (host === "localhost" || host === "127.0.0.1") return true;
  } catch {
    return false;
  }
  return allowed.includes(origin);
}

export const MAX_MESSAGE = 4096;
/** Messages a socket may send in one window before it is closed */
export const RATE_LIMIT = { count: 120, windowMs: 10_000 };
