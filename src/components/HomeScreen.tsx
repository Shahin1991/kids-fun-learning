"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { getModulesForSection, HOME_SECTION_ORDER, type HomeSection } from "@/data/modules";
import { readAgePref, saveAgePref, type AgeChoice } from "@/lib/age-pref";
import { AgePicker } from "./AgePicker";
import { getSettings } from "@/lib/storage/settings";
import { AgeGroupSection } from "./AgeGroupSection";
import { LogoLongPress } from "./LogoLongPress";
import { LogoMark } from "@/lib/branding/brand-mark";
import { CalmToggle } from "./CalmToggle";
import { MusicToggle } from "./MusicToggle";
import { PageContainer } from "./PageContainer";
import { SoundToggle } from "./SoundToggle";
import { WelcomeBanner } from "./WelcomeBanner";
import { ThemeToggle } from "./ThemeToggle";

const AGE_LABEL: Record<AgeChoice, string> = { toddler: "Ages 2-3", "early-learning": "Ages 4-6", advanced: "Ages 7-8", others: "More games", all: "All ages" };
/** The chosen age's section opens; from 4 up "Play Together" opens too, since its games moved out of the age bands. */
const expandFor = (c: AgeChoice) => new Set<HomeSection>(c === "all" ? HOME_SECTION_ORDER : c === "early-learning" || c === "advanced" ? [c, "together"] : [c]);

export function HomeScreen() {
  /** null until settings load, so switched-off modules never flash up (or get tapped) first. */
  const [disabled, setDisabled] = useState<string[] | null>(null);
  const [pref, setPref] = useState<AgeChoice | null>(null);
  const [open, setOpen] = useState<Set<HomeSection>>(() => new Set(HOME_SECTION_ORDER));
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    getSettings().then((s) => setDisabled(s.disabledModules)).catch(() => setDisabled([]));
    // Read the saved age after mount so the server and first client render agree.
    const t = setTimeout(() => {
      const saved = readAgePref();
      setPref(saved);
      if (saved) setOpen(expandFor(saved));
      else setPicking(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const choose = (c: AgeChoice) => {
    saveAgePref(c);
    setPref(c);
    setOpen(expandFor(c));
    setPicking(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const toggle = (g: HomeSection) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(g)) n.delete(g);
      else n.add(g);
      return n;
    });
  const jump = (g: HomeSection) => {
    setOpen((s) => new Set([...s, g]));
    setTimeout(() => document.getElementById(`group-${g}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  return (
    <PageContainer>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <LogoLongPress>
          <span className="flex items-center gap-2 text-2xl font-extrabold leading-tight text-toddler-dark sm:gap-3 sm:text-4xl">
            <LogoMark size={48} rounded />
            Kids Learning Hub
          </span>
        </LogoLongPress>
        <div className="flex shrink-0 gap-1.5 sm:gap-2">
          <ThemeToggle />
          <CalmToggle />
          <MusicToggle />
          <SoundToggle />
          <Link
            href="/parent/unlock"
            aria-label="Parents: settings and progress"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-3xl shadow-md active:scale-95 sm:h-20 sm:w-20 sm:text-4xl bg-surface"
          >
            🔒
          </Link>
        </div>
      </header>
      {disabled && (
        <>
          <WelcomeBanner hidden={disabled} age={pref} ageLabel={pref ? AGE_LABEL[pref] : "Pick your age"} onJump={jump} onChangeAge={() => setPicking(true)} />
          {HOME_SECTION_ORDER.map((g) => (
            <AgeGroupSection key={g} ageGroup={g} open={open.has(g)} onToggle={() => toggle(g)} modules={getModulesForSection(g).filter((m) => !disabled.includes(m.id))} />
          ))}
        </>
      )}
      <AnimatePresence>{picking && <AgePicker onPick={choose} onClose={pref ? () => setPicking(false) : undefined} />}</AnimatePresence>
    </PageContainer>
  );
}
