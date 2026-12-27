"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme, type ThemePref } from "@/components/ThemeProvider";
import { useSetMotionOverride } from "@/components/ReducedMotionProvider";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { HomeButton } from "@/components/HomeButton";
import { InstallCard, VitalsCard } from "@/components/ParentDeviceCards";
import { PageContainer } from "@/components/PageContainer";
import { MODULES } from "@/data/modules";
import { applyCalm, applyMasterVolume, VOLUME_OPTIONS } from "@/lib/calm";
import { audioManager } from "@/lib/audio/AudioManager";
import { normalizeVoice, SPEED_OPTIONS, STYLE_OPTIONS, VOICE_SAMPLE, type VoicePrefs } from "@/lib/audio/voice";
import { relayConfigured } from "@/lib/multiplayer/RemoteSession";
import { bestMovesOf, bestScoreOf, getAllProgress } from "@/lib/progress/progress";
import { getAllStars } from "@/lib/rewards/RewardManager";
import type { AppSettings, ProgressRecord } from "@/lib/storage/db";
import { hashPin, newSalt } from "@/lib/storage/pin";
import { getDb } from "@/lib/storage/db";
import { getSettings, updateSettings } from "@/lib/storage/settings";

/** Pending re-lock; a remount straight after (React dev double-mount) cancels it instead of locking. */
let pendingLock: ReturnType<typeof setTimeout> | undefined;

export default function ParentDashboard() {
  const router = useRouter();
  const setMotionOverride = useSetMotionOverride();
  const { pref: themePref, setPref: setThemePref } = useTheme();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [progress, setProgress] = useState<Record<string, ProgressRecord[]>>({});
  const [stars, setStars] = useState<Record<string, number>>({});
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [voices, setVoices] = useState<{ name: string; lang: string }[]>([]);

  // Device voices load asynchronously (and can change), so keep the list fresh
  useEffect(() => {
    const load = () => setVoices(audioManager.listVoices().map((v) => ({ name: v.name, lang: v.lang })));
    load();
    window.speechSynthesis?.addEventListener?.("voiceschanged", load);
    return () => window.speechSynthesis?.removeEventListener?.("voiceschanged", load);
  }, []);

  useEffect(() => {
    clearTimeout(pendingLock);
    // Not real security: this flag is trivially editable in devtools.
    if (sessionStorage.getItem("parent-unlocked") !== "1") {
      router.replace("/parent/unlock");
      return;
    }
    Promise.all([getSettings(), getAllProgress(), getAllStars()])
      .then(([s, p, st]) => {
        setSettings(s);
        setProgress(p);
        setStars(st);
      })
      .catch(() => setLoadError(true));
    // Leaving the dashboard any way at all (Home button, back, closing) locks it again.
    return () => {
      pendingLock = setTimeout(() => sessionStorage.removeItem("parent-unlocked"), 0);
    };
  }, [router]);

  if (loadError) {
    return (
      <PageContainer>
        <HomeButton />
        <Card>Settings could not be loaded. This can happen in private browsing. Please try again in a normal window.</Card>
      </PageContainer>
    );
  }
  if (!settings) return <PageContainer><p>Loading…</p></PageContainer>;

  // Toggle against the stored value (not this render's copy), so quick taps never undo each other.
  const toggleModule = async (id: string) => {
    const current = (await getSettings()).disabledModules;
    const disabledModules = current.includes(id) ? current.filter((m) => m !== id) : [...current, id];
    setSettings(await updateSettings({ disabledModules }));
  };

  // Same effect as the home-screen leaf, but owned by the parent: no animation, no music, quieter sounds.
  const setCalmProfile = async (on: boolean) => {
    applyCalm(on);
    setMotionOverride(on ? true : null);
    if (on) audioManager.setMusic(false);
    setSettings(await updateSettings({ calm: on, reducedMotion: on ? true : null, ...(on ? { musicEnabled: false } : {}) }));
  };

  const setVolume = async (value: number) => {
    applyMasterVolume(value);
    setSettings(await updateSettings({ masterVolume: value }));
  };

  const setMotion = async (value: boolean | null) => {
    setSettings(await updateSettings({ reducedMotion: value }));
    setMotionOverride(value);
  };

  const setVoice = async (patch: Partial<VoicePrefs>) => {
    const next = normalizeVoice({ ...normalizeVoice(settings.voice), ...patch });
    audioManager.setVoicePrefs(next);
    setSettings(await updateSettings({ voice: next }));
    audioManager.speak(VOICE_SAMPLE, next);
  };

  const setVoiceOn = async (voiceEnabled: boolean) => {
    audioManager.setVoiceEnabled(voiceEnabled);
    setSettings(await updateSettings({ voiceEnabled }));
    if (voiceEnabled) audioManager.speak(VOICE_SAMPLE, normalizeVoice(settings.voice));
  };

  const setOnlinePlay = async (onlinePlay: boolean) => {
    setSettings(await updateSettings({ onlinePlay }));
  };

  const setTimer = async (timerMinutes: number | null) => {
    setSettings(await updateSettings({ timerMinutes }));
  };

  const changePin = async () => {
    if (!/^\d{4,8}$/.test(newPin)) {
      setPinMsg("Use 4 to 8 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg("The two PINs do not match.");
      return;
    }
    const pinSalt = newSalt();
    setSettings(await updateSettings({ pinSalt, pinHash: await hashPin(newPin, pinSalt), pinIsDefault: false }));
    setNewPin("");
    setConfirmPin("");
    setPinMsg("PIN changed.");
  };

  /** Two taps (no browser dialog): the first asks, the second erases progress and settings, then returns to a fresh start. */
  const deleteAll = async () => {
    if (!deleting) {
      setDeleting(true);
      return;
    }
    const db = getDb();
    await Promise.all([db.settings.clear(), db.progress.clear(), db.stars.clear(), db.achievements.clear()]);
    sessionStorage.removeItem("parent-unlocked");
    localStorage.removeItem("parent-pin-fails");
    router.replace("/");
  };

  return (
    <PageContainer>
      <header className="flex items-center gap-3">
        <HomeButton />
        <h1 className="text-3xl font-extrabold">Parent dashboard</h1>
      </header>

      {settings.pinIsDefault && <Card className="bg-kid-yellow/40">You are still using the default PIN (1234). Please change it below.</Card>}

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Modules</h2>
        <ul className="flex flex-col gap-2">
          {MODULES.map((m) => {
            const recs = progress[m.id] ?? [];
            const score = bestScoreOf(recs);
            const moves = bestMovesOf(recs);
            return (
              <li key={m.id} className="flex items-center gap-3">
                <label className="flex min-h-12 flex-1 items-center gap-3">
                  <input type="checkbox" className="h-6 w-6" checked={!settings.disabledModules.includes(m.id)} onChange={() => toggleModule(m.id)} />
                  <span>{m.icon} {m.title}</span>
                </label>
                <span className="text-sm">
                  ⭐ {stars[m.id] ?? 0} · played {recs.length}
                  {score !== null && ` · best ${score}`}
                  {moves !== null && ` · fewest moves ${moves}`}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Calm mode</h2>
        <p className="mb-2">Quieter play: no animation, no music, softer and slower tap sounds, and the time-up screen asks for your PIN instead of a sum.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant={settings.calm ? "primary" : "ghost"} onClick={() => setCalmProfile(true)}>On</Button>
          <Button variant={settings.calm ? "ghost" : "primary"} onClick={() => setCalmProfile(false)}>Off</Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Volume</h2>
        <div className="flex flex-wrap gap-2">
          {VOLUME_OPTIONS.map((o) => (
            <Button key={o.label} variant={(settings.masterVolume ?? 1) === o.value ? "primary" : "ghost"} onClick={() => setVolume(o.value)}>{o.label}</Button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Motion</h2>
        <div className="flex flex-wrap gap-2">
          {([[null, "Follow device"], [true, "Reduce motion"], [false, "Full motion"]] as const).map(([v, label]) => (
            <Button key={label} variant={settings.reducedMotion === v ? "primary" : "ghost"} onClick={() => setMotion(v)}>{label}</Button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Appearance</h2>
        <div className="flex flex-wrap gap-2">
          {([["system", "Follow device"], ["light", "☀️ Light"], ["dark", "🌙 Dark"]] as [ThemePref, string][]).map(([v, label]) => (
            <Button key={v} variant={themePref === v ? "primary" : "ghost"} onClick={() => setThemePref(v)}>{label}</Button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Voice</h2>
        <p className="mb-2 text-sm">How the app talks to your child. Slower speech is easier for young children to follow; each change plays a short sample. The 🔊 button in the games only turns off sound effects, so the voice keeps giving instructions.</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {([[true, "Voice on"], [false, "Voice off"]] as const).map(([v, label]) => (
            <Button key={label} variant={(settings.voiceEnabled ?? true) === v ? "primary" : "ghost"} onClick={() => setVoiceOn(v)}>{label}</Button>
          ))}
        </div>
        <p className="mb-1 font-bold">Speed</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {SPEED_OPTIONS.map((o) => (
            <Button key={o.id} variant={normalizeVoice(settings.voice).speed === o.id ? "primary" : "ghost"} onClick={() => setVoice({ speed: o.id })}>{o.label}</Button>
          ))}
        </div>
        <p className="mb-1 font-bold">Style</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {STYLE_OPTIONS.map((o) => (
            <Button key={o.id} variant={normalizeVoice(settings.voice).style === o.id ? "primary" : "ghost"} onClick={() => setVoice({ style: o.id })}>{o.label}</Button>
          ))}
        </div>
        <label className="mb-3 flex flex-col gap-1">
          <span className="font-bold">Voice</span>
          <select
            className="min-h-12 rounded-xl border border-foreground/20 bg-surface px-3 text-lg"
            value={normalizeVoice(settings.voice).voiceName ?? ""}
            onChange={(e) => setVoice({ voiceName: e.target.value || null })}
          >
            <option value="">App voice (automatic)</option>
            {voices.map((v) => (
              <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
            ))}
          </select>
          {voices.length === 0 && <span className="text-sm opacity-70">This device has not listed its voices yet; the best one is chosen automatically.</span>}
        </label>
        <Button variant="ghost" onClick={() => audioManager.speak(VOICE_SAMPLE, normalizeVoice(settings.voice))}>🔊 Test voice</Button>
        <p className="mt-2 text-sm opacity-70">The app&apos;s voice is computer-generated. Lines without a recording, and any other style or voice chosen here, use this device&apos;s own voice.</p>
        <Link href="/parent/sound-test" className="mt-2 inline-flex min-h-touch items-center text-lg font-bold underline">🎵 Compare new sounds</Link>
      </Card>

      {relayConfigured() && (
        <Card>
          <h2 className="mb-2 text-2xl font-bold">Play with another device</h2>
          <p className="mb-2 text-sm">Lets two children play Tic Tac Toe, Connect 4, Snakes &amp; Ladders, Ludo and Uno on two phones or tablets. One device shows four pictures, and the other taps the same four to join. Only the game moves pass through your own relay server; no names, messages or progress are sent, and nothing is stored.</p>
          <div className="flex flex-wrap gap-2">
            {([[false, "Off"], [true, "On"]] as const).map(([v, label]) => (
              <Button key={label} variant={(settings.onlinePlay ?? false) === v ? "primary" : "ghost"} onClick={() => setOnlinePlay(v)}>{label}</Button>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Play timer</h2>
        <p className="mb-2 text-sm">Daily play limit. When time runs out your child solves an addition sum for 5 more minutes (harder each time), or you can enter the PIN to restart the timer.</p>
        <div className="flex flex-wrap gap-2">
          {([[null, "Off"], [15, "15 min"], [30, "30 min"], [45, "45 min"], [60, "1 hour"]] as const).map(([v, label]) => (
            <Button key={label} variant={(settings.timerMinutes ?? null) === v ? "primary" : "ghost"} onClick={() => setTimer(v)}>{label}</Button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Change PIN</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input
            inputMode="numeric"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
            aria-label="New PIN"
            className="min-h-14 rounded-2xl border-2 px-4 text-2xl"
          />
          <input
            inputMode="numeric"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
            aria-label="Type the new PIN again"
            className="min-h-14 rounded-2xl border-2 px-4 text-2xl"
          />
          <Button onClick={changePin}>Save</Button>
          <span role="status">{pinMsg}</span>
        </div>
      </Card>

      <InstallCard />
      <VitalsCard />

      <Card>
        <h2 className="mb-2 text-2xl font-bold">Your data</h2>
        <p className="mb-2 text-sm">Everything is stored only on this device. <Link href="/privacy" className="underline">Read the privacy notice</Link>.</p>
        <Button variant={deleting ? "secondary" : "ghost"} onClick={deleteAll}>
          {deleting ? "Tap again to erase everything" : "🗑️ Delete all data"}
        </Button>
        {deleting && <Button variant="ghost" className="ml-2" onClick={() => setDeleting(false)}>Cancel</Button>}
      </Card>

      <p className="text-center text-sm opacity-60">
        Artwork: <a className="underline" href="https://github.com/jdecked/twemoji">Twemoji</a>, CC-BY 4.0
      </p>

      <Button
        variant="secondary"
        onClick={() => {
          sessionStorage.removeItem("parent-unlocked");
          router.push("/");
        }}
      >
        Lock and leave
      </Button>
    </PageContainer>
  );
}
