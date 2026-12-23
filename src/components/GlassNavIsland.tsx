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
 * The wordmark: the Graphite foil R leading a small-caps IVALDI (design/logo/r-shaders.html,
 * built by design/logo/make_wordmark_assets.py). Its still, then its looping light sweep once
 * that plays. The video is VP9 with transparency, which Safari draws on black, so Safari and
 * reduced-motion visitors keep the still.
 */
function NavWordmark() {
  const [animate, setAnimate] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const safari = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (safari || calm) return;
    // The sweep is a nicety: fetch it only once the page has loaded and the browser is idle, so it
    // never competes with what the first screen needs. The still shows until then.
    let cancelled = false;
    const go = () => {
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const start = () => !cancelled && setAnimate(true);
      if (idle) idle(start, { timeout: 2500 });
      else setTimeout(start, 600);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", go);
    };
  }, []);
  // 302 x 96 files shown at the nav's 32 px height.
  return (
    <span className="relative block h-8 w-[100.67px] shrink-0">
      <img src="/assets/logo/rivaldi-foil.png" alt="Rivaldi" width={101} height={32} className="size-full" />
      {animate && (
        <video
          src="/assets/logo/rivaldi-foil-loop.webm"
          width={101}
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

/** The element's top in the document: offsetTop alone is relative to its positioned parent
 *  (#projects sits in main, which the section transitions position). */
const docTop = (el: HTMLElement) => {
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  return y;
};

/** Where to scroll for a section. The networks strip is pinned, so its own position says nothing
 *  once the page is past it: it is alone on screen just before the projects panel comes in. */
const scrollTarget = (id: SectionId) => {
  // On the scroll tour the sections are fixed layers: the tour knows where its stops are.
  if (window.tour) return window.tour.stop(id);
  const el = document.getElementById(id);
  const panel = document.querySelector<HTMLElement>("main");
  if (id === "networks" && panel && document.documentElement.classList.contains("tx")) {
    return docTop(panel) - window.innerHeight;
  }
  return el ? docTop(el) : null;
};

export default function GlassNavIsland() {
  const [active, setActive] = useState<SectionId>("networks");
  const clickLockUntil = useRef(0);

  useEffect(() => {
    setGlassTempo("quick");
    const onScroll = () => {
      if (Date.now() < clickLockUntil.current) return;
      if (window.tour) {
        const at = window.tour.current();
        setActive(at === "top" ? "networks" : at);
        return;
      }
      // A section is current once its top passes the middle of the screen; the end of the page
      // belongs to the last one, however short it is.
      const probe = window.scrollY + window.innerHeight * 0.45;
      let next: SectionId = "networks";
      for (const opt of NAV_OPTIONS) {
        const el = document.getElementById(opt.value);
        if (el && docTop(el) <= probe) next = opt.value;
      }
      const end = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= end - 4) next = NAV_OPTIONS[NAV_OPTIONS.length - 1].value;
      setActive(next);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (id: SectionId) => {
    clickLockUntil.current = Date.now() + 1200;
    setActive(id);
    const top = scrollTarget(id);
    if (top !== null) window.scrollTo({ top, behavior: "smooth" });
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
          className="relative z-10 flex items-center pl-2"
        >
          <NavWordmark />
        </a>

        <div
          className="relative z-10 hidden md:block"
          // The current tab reports no change when clicked: go to its section all the same
          // (Networks counts as current from the top of the page).
          onClick={(e) => {
            if ((e.target as Element).closest('[role="radio"][aria-checked="true"]')) handleNav(active);
          }}
        >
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
