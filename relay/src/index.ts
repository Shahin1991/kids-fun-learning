/**
 * Relay for two-device play. Each room (a game and a picture code) is a Durable Object holding at most two
 * WebSockets, a host and a guest; it passes every message from one to the other unchanged. Nothing is stored
 * and message contents are never logged. Hibernation keeps an idle room free.
 */
import { DurableObject } from "cloudflare:workers";
import { decideJoin, MAX_MESSAGE, originAllowed, RATE_LIMIT, validId, validRoom, type Member, type Role } from "./rules";

export interface Env {
  ROOMS: DurableObjectNamespace<Room>;
  /** Comma-separated origins of the site, e.g. "https://kids-learning-hub.pages.dev" */
  ALLOWED_ORIGINS?: string;
}

const json = (data: unknown) => JSON.stringify(data);

/** A socket that dropped without a goodbye throws on send; its own close handler tidies it up. */
function trySend(ws: WebSocket, data: string) {
  try {
    ws.send(data);
  } catch {
    // already gone
  }
}

export class Room extends DurableObject<Env> {
  /** Messages per socket in the current window (reset if the room hibernates, which is fine) */
  private rate = new Map<WebSocket, { count: number; start: number }>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // Keep-alive pings are answered without waking the room
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  private members(except?: WebSocket) {
    return this.ctx
      .getWebSockets()
      .filter((ws) => ws !== except)
      .map((ws) => ({ ws, member: ws.deserializeAttachment() as Member | null }))
      .filter((m): m is { ws: WebSocket; member: Member } => Boolean(m.member));
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const role = url.searchParams.get("as") as Role;
    const id = url.searchParams.get("id") ?? "";
    const rejoin = url.searchParams.get("rejoin") === "1";
    const [client, server] = Object.values(new WebSocketPair());

    const present = this.members();
    const decision = decideJoin(
      present.map((m) => m.member),
      role,
      id,
      rejoin,
    );
    if (!decision.ok) {
      // Say why, then close: the child sees "That room is full" and so on
      server.accept();
      server.send(json({ t: decision.reason }));
      server.close(4000, decision.reason);
      return new Response(null, { status: 101, webSocket: client });
    }

    for (const { ws, member } of present) if (decision.replace.includes(member.id)) ws.close(4001, "replaced");
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role, id } satisfies Member);
    const others = present.filter((m) => m.member.id !== id);
    if (others.length) {
      server.send(json({ t: "peer", here: true }));
      for (const { ws } of others) trySend(ws, json({ t: "peer", here: true }));
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== "string" || message.length > MAX_MESSAGE) return;
    const now = Date.now();
    const r = this.rate.get(ws);
    if (!r || now - r.start > RATE_LIMIT.windowMs) this.rate.set(ws, { count: 1, start: now });
    else if (++r.count > RATE_LIMIT.count) {
      ws.close(4008, "too many messages");
      return;
    }
    for (const { ws: other } of this.members(ws)) trySend(other, message);
  }

  async webSocketClose(ws: WebSocket, code: number) {
    this.rate.delete(ws);
    const gone = ws.deserializeAttachment() as Member | null;
    try {
      ws.close(code === 1005 || code === 1006 ? 1000 : code, "bye");
    } catch {
      // already closed
    }
    // A reconnect replaces the old socket; only say "left" when nobody holds that seat any more
    const rest = this.members(ws);
    if (gone && !rest.some((m) => m.member.role === gone.role)) for (const { ws: other } of rest) trySend(other, json({ t: "peer", here: false }));
  }

  async webSocketError(ws: WebSocket) {
    await this.webSocketClose(ws, 1011);
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/room\/([^/]+)\/([^/]+)$/);
    if (!m) return new Response(url.pathname === "/" ? "ok" : "not found", { status: url.pathname === "/" ? 200 : 404 });
    const [, game, code] = m;
    const allowed = (env.ALLOWED_ORIGINS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!originAllowed(req.headers.get("Origin"), allowed)) return new Response("forbidden", { status: 403 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("expected a websocket", { status: 426 });
    const role = url.searchParams.get("as");
    if (!validRoom(game, code) || (role !== "host" && role !== "guest") || !validId(url.searchParams.get("id") ?? "")) return new Response("bad room", { status: 400 });
    return env.ROOMS.get(env.ROOMS.idFromName(`${game}:${code}`)).fetch(req);
  },
} satisfies ExportedHandler<Env>;
