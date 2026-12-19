import { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { setGlassTempo } from "@/components/liquid-glass/engine";
import { TELEGRAM_HANDLE, TELEGRAM_URL } from "@/data/launchpads";

const NAV_OPTIONS = [
  { value: "networks", label: "Networks" },
  { value: "projects", label: "Projects" },
  { value: "contact", label: "Contact" },
] as const;

type SectionId = (typeof NAV_OPTIONS)[number]["value"];

export default function GlassNavIsland() {
  const [active, setActive] = useState<SectionId>("networks");
  const clickLockUntil = useRef(0);

  useEffect(() => {
    setGlassTempo("quick");
    const onScroll = () => {
      if (Date.now() < clickLockUntil.current) return;
      const probe = window.scrollY + 220;
      let next: SectionId = "networks";
      for (const opt of NAV_OPTIONS) {
        const el = document.getElementById(opt.value);
        if (el && el.offsetTop <= probe) next = opt.value;
      }
      setActive(next);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (id: SectionId) => {
    clickLockUntil.current = Date.now() + 750;
    setActive(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pointer-events-none"
      style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
    >
      <GlassCard
        blur={2}
        tint={0.34}
        className="pointer-events-auto flex w-full max-w-3xl items-center justify-between gap-2 rounded-full px-2.5 py-1.5 sm:px-3.5"
      >
        <a
          href="#top"
          className="relative z-10 flex items-center gap-2.5 pl-1 text-[15px] font-semibold tracking-[-0.02em] text-[#fff8ee]"
        >
          <img
            src="/assets/icons/r-logo.svg"
            alt="R"
            width={28}
            height={28}
            className="size-7 shrink-0 rounded-[9px]"
          />
          <span className="hidden sm:inline">Rivaldi</span>
        </a>

        <div className="relative z-10 hidden md:block">
          <GlassTabs<SectionId>
            aria-label="Primary navigation"
            value={active}
            onValueChange={handleNav}
            options={NAV_OPTIONS}
            size="sm"
            highlightClassName="bg-white/20"
            className="bg-white/[0.06]"
          />
        </div>

        <div className="relative z-10">
          <GlassButton
            asChild
            size="sm"
            material="tinted"
            tempo="quick"
            className="bg-[#fde6be] text-[#090705]"
          >
            <a href={TELEGRAM_URL} target="_blank" rel="noopener">
              <img
                src="/assets/icons/telegram.svg"
                alt=""
                width={14}
                height={14}
                className="size-3.5 shrink-0 brightness-0"
              />
              <span>{TELEGRAM_HANDLE}</span>
            </a>
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}
