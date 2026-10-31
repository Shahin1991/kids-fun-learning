import type { ToyEngine } from "@/lib/toy3d/ToyScene";
import type { GameLevel } from "./types";

export interface DicePlayer {
  name: string;
  emoji: string;
  /** CSS colour used for the player chip */
  color: string;
  info: string;
  human: boolean;
}

export interface DiceState {
  players: DicePlayer[];
  current: number;
  canRoll: boolean;
  /** The child must tap one of their glowing pawns */
  choosing: boolean;
  message: string;
  winner: number | null;
  rolled: number | null;
}

/** One step a person takes in a dice game, sent to the other device in two-device play. */
export type DiceAction = { kind: "roll"; value: number } | { kind: "choose"; token: number };

export type DiceSound = "roll" | "hop" | "up" | "down" | "capture" | "home" | "win" | "lose" | "pass";

export interface DiceOptions {
  reducedMotion?: boolean;
  players?: number;
  /** How many of the seats are people sharing the device (the rest are robots) */
  humans?: number;
  level?: GameLevel;
  /** Two-device play: this device acts for one seat; it reports what that seat does */
  onAction?: (a: DiceAction) => void;
  onState?: (s: DiceState) => void;
  onSound?: (k: DiceSound, n?: number) => void;
  onResult?: (r: { result: "win" | "lose"; players: number; humans: number; level: GameLevel }) => void;
}

export interface DiceEngine extends ToyEngine {
  /** `first` is the seat that starts (two devices must agree); otherwise seat 0 */
  newGame(cfg: { players: number; humans: number; level: GameLevel; first?: number }): void;
  roll(): void;
  /** Two-device play: the seat this device plays (shown as "You"), or null to play everyone here */
  setLocalSeat(seat: number | null): void;
  /** An action from the other device, or one replayed while catching up; applied in order when the game is ready */
  applyRemote(a: DiceAction): void;
}
