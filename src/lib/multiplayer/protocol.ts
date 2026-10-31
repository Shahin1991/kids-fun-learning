/**
 * Two-device play keeps both devices in lockstep: they run the same pure game rules on the same moves.
 * The host (seat 0, Player 1) decides each round's random seed and who goes first; every move is numbered,
 * so a device that missed some (a dropped connection, a reload) can catch up from the other's log.
 */

export type Seat = 0 | 1;

export interface Round<C> {
  /** Counts rounds in this room, so a move from an old game is never applied to a new one */
  n: number;
  seed: number;
  first: Seat;
  config: C;
}

export interface Played<M> {
  by: Seat;
  move: M;
}

export interface GameLog<M, C> {
  round: Round<C> | null;
  moves: Played<M>[];
}

/** Between the two devices (the relay passes them on unchanged). */
export type PeerMsg<M, C> =
  | { t: "hello" } // "send me the game so far"
  | { t: "start"; round: Round<C>; moves: Played<M>[] }
  | { t: "move"; n: number; i: number; by: Seat; move: M }
  | { t: "rematch" }
  | { t: "bye" };

/** From the relay itself. */
export type RelayMsg = { t: "peer"; here: boolean } | { t: "full" } | { t: "taken" } | { t: "nohost" };

export const emptyLog = <M, C>(): GameLog<M, C> => ({ round: null, moves: [] });

export const otherSeat = (s: Seat): Seat => (s === 0 ? 1 : 0);

/** The host's next round: a fresh seed, and the other player starts. */
export function nextRound<M, C>(log: GameLog<M, C>, config: C, r: () => number = Math.random): GameLog<M, C> {
  const prev = log.round;
  return { round: { n: (prev?.n ?? 0) + 1, seed: 1 + Math.floor(r() * 2 ** 31), first: prev ? otherSeat(prev.first) : 0, config }, moves: [] };
}

/** A move made on this device: the new log, and the message telling the other device. */
export function addMove<M, C>(log: GameLog<M, C>, by: Seat, move: M): { log: GameLog<M, C>; msg: PeerMsg<M, C> | null } {
  if (!log.round) return { log, msg: null };
  const msg: PeerMsg<M, C> = { t: "move", n: log.round.n, i: log.moves.length, by, move };
  return { log: { ...log, moves: [...log.moves, { by, move }] }, msg };
}

export const startMsg = <M, C>(log: GameLog<M, C>): PeerMsg<M, C> | null => (log.round ? { t: "start", round: log.round, moves: log.moves } : null);

export interface Received<M, C> {
  log: GameLog<M, C>;
  /** A different round: start it from scratch, then replay `moves` */
  reset?: { round: Round<C>; moves: Played<M>[] };
  /** Moves to play on top of the current game, in order */
  apply?: Played<M>[];
  /** Ask the other device for the whole game (a move went missing) */
  resync?: boolean;
}

const sameRound = <C>(a: Round<C> | null, b: Round<C>) => Boolean(a) && a!.n === b.n && a!.seed === b.seed;

/**
 * What a game or move message from the other device means for this device's log.
 * After a reconnect both devices send their whole game: only the host's can start a round,
 * but either can bring moves the other missed.
 */
export function receive<M, C>(log: GameLog<M, C>, msg: PeerMsg<M, C>, asHost = false): Received<M, C> {
  if (msg.t === "start") {
    if (!sameRound(log.round, msg.round)) {
      if (asHost) return { log };
      return { log: { round: msg.round, moves: msg.moves }, reset: { round: msg.round, moves: msg.moves } };
    }
    if (msg.moves.length > log.moves.length) {
      return { log: { round: log.round, moves: msg.moves }, apply: msg.moves.slice(log.moves.length) };
    }
    return { log };
  }
  if (msg.t === "move") {
    if (!log.round || msg.n !== log.round.n) return { log, resync: !log.round || msg.n > log.round.n };
    if (msg.i < log.moves.length) return { log };
    if (msg.i > log.moves.length) return { log, resync: true };
    const played = { by: msg.by, move: msg.move };
    return { log: { ...log, moves: [...log.moves, played] }, apply: [played] };
  }
  return { log };
}
