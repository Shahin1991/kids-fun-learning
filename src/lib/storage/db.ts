import Dexie, { type EntityTable } from "dexie";
import type { AgeGroup } from "@/data/modules";
import type { VoicePrefs } from "@/lib/audio/voice";

export type { AgeGroup };

export interface AppSettings {
  id: "app-settings";
  /** Sound effects only; the voice has its own switch. */
  soundEnabled: boolean;
  /** Spoken instructions, switched off only from the parent dashboard; missing means on. */
  voiceEnabled?: boolean;
  musicEnabled: boolean;
  /** null = follow the OS preference */
  reducedMotion: boolean | null;
  /** Calm mode from the home header: reduced motion plus music off; missing means off. */
  calm?: boolean;
  /** Overall volume 0..1 from the parent dashboard; missing means full. */
  masterVolume?: number;
  pinHash: string;
  pinSalt: string;
  pinIsDefault: boolean;
  /** Module ids that are switched off; empty means everything is on. */
  disabledModules: string[];
  /** Daily play limit in minutes; null/undefined means no timer. */
  timerMinutes?: number | null;
  /** Two-device play through the relay (Play Together board games); missing means off. */
  onlinePlay?: boolean;
  /** Spoken voice speed, style and device voice; missing means the defaults (slow, natural, automatic). */
  voice?: Partial<VoicePrefs>;
}

export interface ProgressRecord {
  id?: number;
  moduleId: string;
  score?: number;
  moves?: number;
  /** e.g. memory difficulty */
  variant?: string;
  completedAt: number;
}

export interface StarRecord {
  moduleId: string;
  count: number;
}

export interface AchievementRecord {
  id: string;
  unlockedAt: number;
}

class KidsDB extends Dexie {
  settings!: EntityTable<AppSettings, "id">;
  progress!: EntityTable<ProgressRecord, "id">;
  stars!: EntityTable<StarRecord, "moduleId">;
  achievements!: EntityTable<AchievementRecord, "id">;

  constructor() {
    super("kids-learning-hub");
    this.version(1).stores({
      settings: "id",
      progress: "++id, moduleId, completedAt",
      stars: "moduleId",
      achievements: "id",
    });
  }
}

let instance: KidsDB | null = null;

/** Lazily created so nothing touches IndexedDB during the static build. */
export function getDb(): KidsDB {
  if (!instance) instance = new KidsDB();
  return instance;
}
