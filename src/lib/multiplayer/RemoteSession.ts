
/** The relay's address, baked in at build time; without it two-device play stays hidden. */
export const RELAY_URL = process.env.NEXT_PUBLIC_RELAY_URL ?? "";

export const relayConfigured = () => RELAY_URL.length > 0;

/** Two-device play can be offered: a relay is configured and the device thinks it is online. */
export const remoteAvailable = () => relayConfigured() && (typeof navigator === "undefined" || navigator.onLine !== false);

export type Role = "host" | "guest";
export type Rejection = "taken" | "full" | "nohost";
export type SessionStatus = "connecting" | "open" | "retrying" | "closed" | { rejected: Rejection } | "unreachable";

interface SessionOpts {
  game: string;
  /** The room in the relay's address: a picture code or an invite (see room-code) */
  room: string;
  role: Role;
  /** This device's id for the session, so a reconnect replaces its own old socket */
  id: string;
  /** Coming back to a game already under way (a reload): a guest may wait for the host */
  rejoin?: boolean;
  onMessage: (msg: { t: string } & Record<string, unknown>) => void;
  onStatus: (s: SessionStatus) => void;
}

const PING_MS = 20_000;
/** Attempts before the first connection counts as "can't reach the internet" */
const FIRST_TRIES = 3;

export const newSessionId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, "0")).join("");

/** One WebSocket to a room on the relay, with keep-alive pings and reconnecting after drops. */
export class RemoteSession {
  private ws: WebSocket | null = null;
  private closed = false;
  private opened = false;
  private tries = 0;
  private retry: ReturnType<typeof setTimeout> | undefined;
  private ping: ReturnType<typeof setInterval> | undefined;

  constructor(private opts: SessionOpts) {
    this.connect();
  }

  private url() {
    const q = new URLSearchParams({ as: this.opts.role, id: this.opts.id, rejoin: this.opts.rejoin || this.opened ? "1" : "0" });
    return `${RELAY_URL.replace(/\/$/, "")}/room/${this.opts.game}/${this.opts.room}?${q}`;
  }

  private connect() {
    if (this.closed) return;
    this.opts.onStatus(this.opened ? "retrying" : "connecting");
    let ws: WebSocket;
    try {
      ws = new WebSocket(this.url());
    } catch {
      this.scheduleRetry();
      return;
    }
    this.ws = ws;
    let rejected = false;
    ws.onopen = () => {
      this.opened = true;
      this.tries = 0;
      this.opts.onStatus("open");
      clearInterval(this.ping);
      this.ping = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send("ping"), PING_MS);
    };
    ws.onmessage = (e) => {
      if (typeof e.data !== "string" || e.data === "pong") return;
      let msg: { t?: unknown } & Record<string, unknown>;
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      if (typeof msg?.t !== "string") return;
      if (msg.t === "taken" || msg.t === "full" || msg.t === "nohost") {
        rejected = true;
        this.closed = true;
        this.opts.onStatus({ rejected: msg.t });
        return;
      }
      this.opts.onMessage(msg as { t: string } & Record<string, unknown>);
    };
    ws.onclose = () => {
      // A socket already let go of (closed, or put to sleep) has nothing more to do
      if (this.ws !== ws) return;
      clearInterval(this.ping);
      this.ws = null;
      if (rejected || this.closed) return;
      this.scheduleRetry();
    };
  }

  private scheduleRetry() {
    if (this.closed) return;
    this.tries += 1;
    if (!this.opened && this.tries >= FIRST_TRIES) {
      this.closed = true;
      this.opts.onStatus("unreachable");
      return;
    }
    this.opts.onStatus("retrying");
    const delay = Math.min(15_000, 1000 * 2 ** Math.min(4, this.tries - 1));
    clearTimeout(this.retry);
    this.retry = setTimeout(() => this.connect(), delay);
  }

  /**
   * The page is going into the browser's back/forward cache, where it stays alive unseen: let go of the room so it
   * doesn't keep a seat (the friend then sees "left"). `wake()` comes back if the page is shown again.
   */
  sleep() {
    if (this.closed) return;
    clearTimeout(this.retry);
    clearInterval(this.ping);
    this.ws?.close(1000, "away");
    this.ws = null;
  }

  /** Reconnect now (the page became visible again, or the device came back online). */
  wake() {
    if (this.closed || this.ws) return;
    clearTimeout(this.retry);
    this.connect();
  }

  send(msg: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  close() {
    this.closed = true;
    clearTimeout(this.retry);
    clearInterval(this.ping);
    this.ws?.close(1000, "bye");
    this.ws = null;
    this.opts.onStatus("closed");
  }
}
