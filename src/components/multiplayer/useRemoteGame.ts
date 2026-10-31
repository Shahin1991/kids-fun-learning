"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { onAppPause } from "@/lib/app-pause";
import { addMove, emptyLog, nextRound, receive, startMsg, type GameLog, type PeerMsg, type Played, type Round, type Seat } from "@/lib/multiplayer/protocol";
import { newSessionId, relayConfigured, RemoteSession, remoteAvailable, type Rejection, type Role, type SessionStatus } from "@/lib/multiplayer/RemoteSession";
import { codeToSlug, isInviteSlug, makeCode, makeInviteSlug, slugToCode, validSlug, type RoomCode } from "@/lib/multiplayer/room-code";
import { getSettings, SETTINGS_CHANGED } from "@/lib/storage/settings";

/** idle: not in a room. waiting: host showing the code. joining: guest connecting. away: the friend left or dropped. */
export type RemotePhase = "idle" | "waiting" | "joining" | "playing" | "away" | "error";
/** gone: an invite link whose game has ended. off: an invite link opened while the parent switch is off. */
export type RemoteError = Rejection | "unreachable" | "gone" | "off";

export interface RemoteInfo {
  phase: RemotePhase;
  role: Role | null;
  /** Host is seat 0 (Player 1), guest seat 1 (Player 2) */
  seat: Seat | null;
  /** The four pictures, for a room joined in person */
  code: RoomCode | null;
  /** The invite link, for a room joined from far away */
  link: string | null;
  error: RemoteError | null;
  /** The connection dropped and is coming back */
  reconnecting: boolean;
}

const IDLE: RemoteInfo = { phase: "idle", role: null, seat: null, code: null, link: null, error: null, reconnecting: false };

/** The query parameter an invite link carries */
const JOIN_PARAM = "join";

/** This game page, opened to join `slug` */
export const inviteUrl = (slug: string) => {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set(JOIN_PARAM, slug);
  return url.toString();
};

interface Saved<M, C> {
  slug: string;
  role: Role;
  id: string;
  log: GameLog<M, C>;
}

interface Opts<M, C> {
  /** The module id: one room per game and code */
  game: string;
  /** The host's settings for each new round (board size, players…) */
  config: () => C;
  /** Start a round from scratch as `seat`, then play `moves` (all of them, on both sides) */
  onReset: (round: Round<C>, moves: Played<M>[], seat: Seat) => void;
  /** One move from the other device (or one this device missed) */
  onMove: (played: Played<M>) => void;
  /** The page was opened from an invite link: show the lobby */
  onLinkJoin: () => void;
}

const storeKey = (game: string) => `kids-remote:${game}`;

function readSaved<M, C>(game: string): Saved<M, C> | null {
  try {
    const raw = sessionStorage.getItem(storeKey(game));
    return raw ? (JSON.parse(raw) as Saved<M, C>) : null;
  } catch {
    return null;
  }
}

/** Two-device play is switched on in the parent dashboard (off by default) and a relay is configured; null while loading. */
export function useOnlinePlayAllowed(): boolean | null {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    const load = () =>
      getSettings()
        .then((s) => setOn(Boolean(s.onlinePlay) && remoteAvailable()))
        .catch(() => setOn(false));
    void load();
    window.addEventListener(SETTINGS_CHANGED, load);
    window.addEventListener("online", load);
    window.addEventListener("offline", load);
    return () => {
      window.removeEventListener(SETTINGS_CHANGED, load);
      window.removeEventListener("online", load);
      window.removeEventListener("offline", load);
    };
  }, []);
  return on;
}

/**
 * Plays one game across two devices through the relay. The shell calls `host()` or `join(code)`, sends its own moves
 * with `move()`, and gets the other device's through `onMove`. Each round (and every catch-up) arrives via `onReset`.
 */
export function useRemoteGame<M, C>(opts: Opts<M, C>, allowed: boolean | null) {
  const [info, setInfo] = useState<RemoteInfo>(IDLE);
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });
  const session = useRef<RemoteSession | null>(null);
  const log = useRef<GameLog<M, C>>(emptyLog());
  const me = useRef<{ role: Role; seat: Seat; slug: string; id: string } | null>(null);
  const game = opts.game;

  const persist = useCallback(() => {
    const m = me.current;
    try {
      if (m) sessionStorage.setItem(storeKey(game), JSON.stringify({ slug: m.slug, role: m.role, id: m.id, log: log.current } satisfies Saved<M, C>));
      else sessionStorage.removeItem(storeKey(game));
    } catch {
      // storage can be blocked; a reload then simply starts over
    }
  }, [game]);

  const send = useCallback((msg: PeerMsg<M, C>) => session.current?.send(msg), []);

  const newRound = useCallback(() => {
    log.current = nextRound(log.current, optsRef.current.config());
    persist();
    optsRef.current.onReset(log.current.round!, [], me.current?.seat ?? 0);
    const msg = startMsg(log.current);
    if (msg) send(msg);
  }, [persist, send]);

  const stop = useCallback(
    (sayBye: boolean) => {
      if (sayBye) session.current?.send({ t: "bye" } satisfies PeerMsg<M, C>);
      session.current?.close();
      session.current = null;
      me.current = null;
      log.current = emptyLog();
      persist();
    },
    [persist],
  );

  const onMessage = useCallback(
    (raw: { t: string } & Record<string, unknown>) => {
      const m = me.current;
      if (!m) return;
      const host = m.role === "host";
      if (raw.t === "peer") {
        if (!raw.here) {
          setInfo((i) => ({ ...i, phase: i.phase === "playing" ? "away" : i.phase }));
          return;
        }
        if (host && !log.current.round) newRound();
        else if (log.current.round) send(startMsg(log.current)!);
        else send({ t: "hello" });
        setInfo((i) => ({ ...i, phase: log.current.round ? "playing" : i.phase }));
        return;
      }
      const msg = raw as unknown as PeerMsg<M, C>;
      if (msg.t === "hello") {
        const s = startMsg(log.current);
        if (s) send(s);
        return;
      }
      if (msg.t === "rematch") {
        if (host) newRound();
        return;
      }
      if (msg.t === "bye") {
        setInfo((i) => ({ ...i, phase: "away" }));
        return;
      }
      const got = receive(log.current, msg, host);
      log.current = got.log;
      if (got.reset) {
        optsRef.current.onReset(got.reset.round, got.reset.moves, m.seat);
        setInfo((i) => ({ ...i, phase: "playing" }));
      }
      got.apply?.forEach((p) => optsRef.current.onMove(p));
      if (got.resync) send({ t: "hello" });
      if (got.reset || got.apply) persist();
    },
    [newRound, persist, send],
  );

  const connect = useCallback(
    (role: Role, first: string, id: string, rejoin: boolean) => {
      const open = (slug: string) => {
        session.current?.close();
        const invite = isInviteSlug(slug);
        me.current = { role, seat: role === "host" ? 0 : 1, slug, id };
        persist();
        setInfo({
          phase: rejoin && log.current.round ? "playing" : role === "host" ? "waiting" : "joining",
          role,
          seat: role === "host" ? 0 : 1,
          code: slugToCode(slug),
          link: invite ? inviteUrl(slug) : null,
          error: null,
          reconnecting: false,
        });
        const onStatus = (s: SessionStatus) => {
          if (typeof s === "object" || s === "unreachable") {
            // A code already in use: quietly pick another one
            if (typeof s === "object" && s.rejected === "taken" && role === "host" && !rejoin) return open(invite ? makeInviteSlug() : codeToSlug(makeCode()));
            const error: RemoteError = typeof s === "object" ? (invite && s.rejected === "nohost" ? "gone" : s.rejected) : "unreachable";
            session.current = null;
            me.current = null;
            log.current = emptyLog();
            persist();
            setInfo({ ...IDLE, phase: "error", error });
            return;
          }
          setInfo((i) => (i.role ? { ...i, reconnecting: s === "retrying" } : i));
        };
        session.current = new RemoteSession({ game, room: slug, role, id, rejoin, onMessage, onStatus });
      };
      open(first);
    },
    [game, onMessage, persist],
  );

  // Opened from an invite link: join that game. The link leaves the address as it is used, so a reload rejoins below instead.
  useEffect(() => {
    if (allowed === null || session.current) return;
    const url = new URL(window.location.href);
    const slug = url.searchParams.get(JOIN_PARAM);
    if (slug === null) return;
    const t = setTimeout(() => {
      url.searchParams.delete(JOIN_PARAM);
      window.history.replaceState(window.history.state, "", url);
      if (!relayConfigured()) return;
      optsRef.current.onLinkJoin();
      if (!allowed) return setInfo({ ...IDLE, phase: "error", error: navigator.onLine === false ? "unreachable" : "off" });
      if (!isInviteSlug(slug)) return setInfo({ ...IDLE, phase: "error", error: "gone" });
      log.current = emptyLog();
      connect("guest", slug, newSessionId(), false);
    }, 0);
    return () => clearTimeout(t);
  }, [allowed, connect]);

  // Back after a reload: rejoin the same room and replay the game so far
  useEffect(() => {
    if (!allowed || session.current) return;
    if (new URLSearchParams(window.location.search).has(JOIN_PARAM)) return;
    const saved = readSaved<M, C>(game);
    if (!saved || !validSlug(saved.slug)) return;
    log.current = saved.log ?? emptyLog();
    const t = setTimeout(() => {
      if (log.current.round) optsRef.current.onReset(log.current.round, log.current.moves, saved.role === "host" ? 0 : 1);
      connect(saved.role, saved.slug, saved.id, true);
    }, 0);
    return () => clearTimeout(t);
  }, [allowed, game, connect]);

  // Wake a dropped connection when the tab comes back, and let go of the room while the page sits in the back/forward
  // cache; a play-timer lock ends the game for both.
  useEffect(() => {
    const wake = () => document.visibilityState === "visible" && session.current?.wake();
    const hide = () => session.current?.sleep();
    const show = (e: PageTransitionEvent) => e.persisted && session.current?.wake();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", show);
    const offPause = onAppPause((paused) => {
      if (paused && session.current) {
        stop(true);
        setInfo(IDLE);
      }
    });
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", show);
      offPause();
    };
  }, [stop]);

  // Leaving the game page ends the session. A reload does not run this, so it can rejoin; and with no session open
  // there is nothing to end (React's development double-mount runs it once at the start, before the rejoin).
  useEffect(
    () => () => {
      if (session.current) stop(true);
    },
    [stop],
  );

  return {
    info,
    /** Start a room and show its code */
    host: useCallback(() => {
      log.current = emptyLog();
      connect("host", codeToSlug(makeCode()), newSessionId(), false);
    }, [connect]),
    /** The friend is far away: the host moves to a room only a link can open, and gets that link to send */
    invite: useCallback((): string => {
      const m = me.current;
      const slug = m && isInviteSlug(m.slug) ? m.slug : makeInviteSlug();
      if (!m || m.slug !== slug) connect("host", slug, m?.id ?? newSessionId(), false);
      return inviteUrl(slug);
    }, [connect]),
    join: useCallback(
      (code: RoomCode) => {
        log.current = emptyLog();
        connect("guest", codeToSlug(code), newSessionId(), false);
      },
      [connect],
    ),
    /** A move made on this device */
    move: useCallback(
      (move: M) => {
        const m = me.current;
        if (!m) return;
        const r = addMove(log.current, m.seat, move);
        log.current = r.log;
        persist();
        if (r.msg) session.current?.send(r.msg);
      },
      [persist],
    ),
    /** Play again: the host starts a new round, a guest asks the host to */
    rematch: useCallback(() => {
      if (me.current?.role === "host") newRound();
      else session.current?.send({ t: "rematch" } satisfies PeerMsg<M, C>);
    }, [newRound]),
    leave: useCallback(() => {
      stop(true);
      setInfo(IDLE);
    }, [stop]),
    /** Back to the start screen after an error */
    reset: useCallback(() => setInfo(IDLE), []),
    /** The game was rebuilt (a new 3D scene): play the current round into it again */
    replay: useCallback(() => {
      if (log.current.round && me.current) optsRef.current.onReset(log.current.round, log.current.moves, me.current.seat);
    }, []),
  };
}
