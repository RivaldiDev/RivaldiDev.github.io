import { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { setGlassTempo } from "@/components/liquid-glass/engine";
import { TELEGRAM_HANDLE, TELEGRAM_URL } from "@/data/launchpads";
import { NAV_TINT } from "@/components/glass-look";

const NAV_OPTIONS = [
  { value: "networks", label: "Networks" },
  { value: "projects", label: "Projects" },
  { value: "contact", label: "Contact" },
] as const;

type SectionId = (typeof NAV_OPTIONS)[number]["value"];

/**
 * The 3D logo (design/logo): its still frame, then its looping video once that plays.
 * The video is VP9 with transparency, which Safari draws on black, so Safari and
 * reduced-motion visitors keep the still.
 */
function NavLogo() {
  const [animate, setAnimate] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const safari = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAnimate(!safari && !calm);
  }, []);
  return (
    <span className="relative block size-8 shrink-0">
      <img src="/assets/logo/r-still.png" alt="R" width={32} height={32} className="size-full" />
      {animate && (
        <video
          src="/assets/logo/r-loop.webm"
          width={32}
          height={32}
          muted
          loop
          autoPlay
          playsInline
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          onError={() => setAnimate(false)}
          className={`absolute inset-0 size-full transition-opacity duration-500 ${playing ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </span>
  );
}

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
      // Fixed and above everything: no part of what other glass sees behind it.
      data-glass-skip=""
      className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pointer-events-none"
      style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
    >
      <GlassCard
        blur={2}
        tint={NAV_TINT}
        className="pointer-events-auto flex w-full max-w-3xl items-center justify-between gap-2 rounded-full px-2.5 py-1.5 sm:px-3.5"
      >
        <a
          href="#top"
          className="relative z-10 flex items-center gap-2.5 pl-1 text-[15px] font-semibold tracking-[-0.02em] text-[#f5f5f5]"
        >
          <NavLogo />
          <span className="hidden sm:inline">Rivaldi</span>
        </a>

        <div className="relative z-10 hidden md:block">
          <GlassTabs<SectionId>
            aria-label="Primary navigation"
            value={active}
            onValueChange={handleNav}
            options={NAV_OPTIONS}
            size="sm"
            // Opaque on purpose: the travelling lens takes this colour without its alpha, so
            // white/20 flashed as a solid white pill. Quiet Silver divider (#585858).
            highlightClassName="bg-[#585858]"
            className="bg-white/[0.06]"
          />
        </div>

        <div className="relative z-10">
          <GlassButton
            asChild
            size="sm"
            tint={NAV_TINT}
            tempo="quick"
            className="text-[#f5f5f5]"
          >
            <a href={TELEGRAM_URL} target="_blank" rel="noopener">
              <img
                src="/assets/icons/telegram.svg"
                alt=""
                width={14}
                height={14}
                className="size-3.5 shrink-0 brightness-0 invert"
              />
              <span>{TELEGRAM_HANDLE}</span>
            </a>
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}
