import type { ToyEngine } from "@/lib/toy3d/ToyScene";

export type GameLevel = "easy" | "medium" | "hard";
export type GameStatus = "player" | "bot" | "win" | "lose" | "draw";
/** The two sides of a board game: "player" moves first by default, "bot" is the robot or Player 2. */
export type Side = "player" | "bot";

export interface BoardOptions {
  reducedMotion?: boolean;
  level?: GameLevel;
  /** Two people share the device: the robot's side ("bot") is played by Player 2. */
  friend?: boolean;
  onStatus?: (s: GameStatus) => void;
  /** A disc or mark landed on the board (for sound). */
  onPlace?: (p: { by: "player" | "bot"; n: number }) => void;
  /** Two-device play: this device made a move (a square or column), to send to the other device */
  onLocalMove?: (at: number) => void;
  /** True when there is a move of yours that can be taken back (the 'Oops' button) */
  onUndoable?: (can: boolean) => void;
  onResult?: (r: { result: "win" | "lose" | "draw"; level: GameLevel }) => void;
}

export interface BoardEngine extends ToyEngine {
  setLevel(level: GameLevel): void;
  /** Switch between playing the robot and a friend; starts a new game. */
  setFriend(friend: boolean): void;
  /** Two-device play: this device plays only `seat`; the other side's moves arrive through `remoteMove`. null ends it. */
  setSeat(seat: Side | null): void;
  /** `first` says who starts (two-device play: both devices must agree); otherwise the sides take turns starting. */
  newGame(first?: Side): void;
  /** A move from the other device, or one replayed while catching up; applied in turn order. */
  remoteMove(at: number, by: Side): void;
  /** Take back your last move and the bot's reply (with a friend: just the last move) */
  undo(): void;
}
