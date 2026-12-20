import { useEffect, useRef, useState } from "react";
import { LAUNCHPADS, type LaunchpadItem } from "@/data/launchpads";

/** Marquee: two rows drifting opposite ways, the bright and dark builds mixed. */
const MARQUEE_ROWS = [
  ["pad-5", "pad-1", "pad-7", "pad-3", "pad-4", "pad-8", "pad-11", "pad-13"],
  ["pad-2", "pad-6", "pad-9", "pad-12", "pad-10", "pad-14", "pad-15"],
];
const byId = (id: string) => LAUNCHPADS.find((p) => p.id === id)!;

/** Seconds one copy of a row takes to pass by on its own. */
const LOOP_SECONDS = [80, 72];

/**
 * Drives a row: it drifts on its own, and can be dragged or swiped by hand (or scrolled sideways
 * on a trackpad). Let go and a fling carries on, then eases back into the drift. Hovering with a
 * mouse slows it to a stop so a card can be read. Reduced motion leaves it to the CSS (a still row
 * that scrolls natively).
 */
function useMarquee(rowRef: React.RefObject<HTMLDivElement | null>, trackRef: React.RefObject<HTMLDivElement | null>, dir: 1 | -1, seconds: number) {
  useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    track.classList.add("is-js");

    let half = track.scrollWidth / 2; // width of one copy of the cards
    let x = dir === 1 ? -half * 0.35 : 0;
    let v = 0; // px per second; starts still and eases into the drift
    let hovered = false;
    let focused = false;
    let visible = false;
    let raf = 0;
    let last = 0;
    // Dragging
    let pid: number | null = null;
    let startX = 0;
    let startOffset = 0;
    let dragging = false;
    let samples: { t: number; x: number }[] = [];
    let suppressClick = false;

    const wrap = () => {
      if (half <= 0) return;
      x = ((x % half) + half) % half - half; // keep within (-half, 0]
    };
    const paint = () => {
      wrap();
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    };
    const drift = () => (hovered || focused ? 0 : (-dir * half) / seconds);

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (!dragging) {
        // Ease toward the drift: a fling slows down, a stop speeds back up.
        v += (drift() - v) * (1 - Math.exp(-dt * 2.2));
        x += v * dt;
        paint();
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const run = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pid = e.pointerId;
      startX = e.clientX;
      startOffset = x;
      dragging = false;
      samples = [{ t: e.timeStamp, x: e.clientX }];
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pid) return;
      const dx = e.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < 6) return;
        dragging = true;
        row.setPointerCapture(e.pointerId);
        row.classList.add("is-dragging");
      }
      x = startOffset + dx;
      paint();
      samples.push({ t: e.timeStamp, x: e.clientX });
      while (samples.length > 2 && e.timeStamp - samples[0].t > 100) samples.shift();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pid) return;
      pid = null;
      if (!dragging) return;
      dragging = false;
      suppressClick = true; // the release is not a click on a card
      setTimeout(() => (suppressClick = false), 0);
      row.classList.remove("is-dragging");
      const a = samples[0];
      const b = samples[samples.length - 1];
      const dt = (b.t - a.t) / 1000;
      v = dt > 0 && e.type === "pointerup" ? Math.max(-4000, Math.min(4000, (b.x - a.x) / dt)) : 0;
      last = 0;
      run();
    };
    const onClick = (e: MouseEvent) => {
      if (!suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const onWheel = (e: WheelEvent) => {
      // Sideways trackpad swipes move the row; vertical wheels still scroll the page.
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      x -= e.deltaX;
      v = 0;
      paint();
    };
    const onEnter = (e: PointerEvent) => { if (e.pointerType === "mouse") hovered = true; };
    const onLeave = () => { hovered = false; };
    const onFocusIn = (e: FocusEvent) => {
      // Only keyboard focus holds the row still: a mouse press focuses the card too.
      if (!(e.target as HTMLElement).matches(":focus-visible")) return;
      focused = true;
      row.scrollLeft = 0; // the browser scrolls the row to show focus; the transform does that here
      const card = (e.target as HTMLElement).closest<HTMLElement>(".pad-marquee-card");
      if (card) {
        x = -card.offsetLeft + row.clientWidth * 0.08;
        v = 0;
        paint();
      }
    };
    const onFocusOut = () => { focused = false; };
    const onVis = () => run();

    row.addEventListener("pointerdown", onDown);
    row.addEventListener("pointermove", onMove);
    row.addEventListener("pointerup", onUp);
    row.addEventListener("pointercancel", onUp);
    row.addEventListener("click", onClick, true);
    row.addEventListener("wheel", onWheel, { passive: false });
    row.addEventListener("pointerenter", onEnter);
    row.addEventListener("pointerleave", onLeave);
    row.addEventListener("focusin", onFocusIn);
    row.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onVis);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    io.observe(row);
    const ro = new ResizeObserver(() => {
      half = track.scrollWidth / 2;
      paint();
    });
    ro.observe(track);
    paint();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      row.removeEventListener("pointerdown", onDown);
      row.removeEventListener("pointermove", onMove);
      row.removeEventListener("pointerup", onUp);
      row.removeEventListener("pointercancel", onUp);
      row.removeEventListener("click", onClick, true);
      row.removeEventListener("wheel", onWheel);
      row.removeEventListener("pointerenter", onEnter);
      row.removeEventListener("pointerleave", onLeave);
      row.removeEventListener("focusin", onFocusIn);
      row.removeEventListener("focusout", onFocusOut);
      track.classList.remove("is-js");
      track.style.transform = "";
    };
  }, [rowRef, trackRef, dir, seconds]);
}

function MarqueeRow({ ids, reverse, onOpen }: { ids: string[]; reverse?: boolean; onOpen: (id: string) => void }) {
  const items = ids.map(byId);
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useMarquee(rowRef, trackRef, reverse ? -1 : 1, LOOP_SECONDS[reverse ? 1 : 0]);
  return (
    <div ref={rowRef} className="pad-marquee-row">
      <div ref={trackRef} className={`pad-marquee-track ${reverse ? "is-reverse" : ""}`}>
        {[...items, ...items].map((pad, i) => {
          const clone = i >= items.length;
          return (
            <div key={`${pad.id}-${i}`} className="pad-marquee-card group" aria-hidden={clone || undefined}>
              <button
                type="button"
                onClick={() => onOpen(pad.id)}
                tabIndex={clone ? -1 : undefined}
                aria-label={`Open preview for ${pad.name}, ${pad.title}`}
                className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[16px] bg-[#101010] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
              >
                <img
                  src={pad.thumb}
                  alt=""
                  width={960}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </button>
              <div className="mt-3 flex flex-col gap-0.5 px-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                <h3 className="truncate text-[15px] font-semibold text-[#f5f5f5] sm:text-[16px]">{pad.name}</h3>
                <span className="truncate text-[12px] text-[#919191]">{pad.title}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function LaunchpadShowcaseIsland() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "tablet">("desktop");

  const activePad: LaunchpadItem | null =
    LAUNCHPADS.find((p) => p.id === openId) ?? null;

  useEffect(() => {
    if (!openId) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  return (
    <section id="projects" className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
      <h2 className="type-section text-[#f5f5f5]">Launchpad Previews</h2>

      <div className="pad-marquee mt-10 flex flex-col gap-6">
        <MarqueeRow ids={MARQUEE_ROWS[0]} onOpen={setOpenId} />
        <MarqueeRow ids={MARQUEE_ROWS[1]} reverse onOpen={setOpenId} />
      </div>

      {activePad && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/85 p-2 backdrop-blur-md sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${activePad.name}, ${activePad.title}`}
          onClick={() => setOpenId(null)}
        >
          <div
            className="mx-auto flex h-full w-full max-w-[1440px] flex-col overflow-hidden rounded-[20px] border border-white/15 bg-[#101010]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-2 border-b border-white/12 bg-[#101010] px-3 py-2.5 sm:px-4">
              <div className="mr-1 flex items-center gap-2">
                <span className="text-[12px] font-semibold text-[#f5f5f5]">{activePad.name}</span>
                <span className="max-w-[180px] truncate text-[12px] text-[#a5a5a5] sm:max-w-none">
                  {activePad.title}
                </span>
              </div>

              <div className="thin-scroll hidden max-w-xl flex-nowrap items-center gap-1 overflow-x-auto xl:flex">
                {LAUNCHPADS.map((p) => {
                  const on = p.id === activePad.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setOpenId(p.id)}
                      className="shrink-0 rounded-md px-2 py-0.5 text-[11px] transition-colors cursor-pointer"
                      style={{
                        background: on ? "var(--color-cta)" : "rgba(255,255,255,0.06)",
                        color: on ? "#101010" : "#a5a5a5",
                        fontWeight: on ? 600 : 400,
                      }}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>

              <div className="ml-auto flex items-center gap-1.5">
                <div className="hidden rounded-full border border-white/12 bg-white/[0.04] p-0.5 sm:flex">
                  <button
                    type="button"
                    onClick={() => setViewport("desktop")}
                    className="rounded-full px-2.5 py-0.5 font-mono text-[10px] cursor-pointer"
                    style={{
                      background:
                        viewport === "desktop"
                          ? "rgba(255,255,255,0.16)"
                          : "transparent",
                      color: viewport === "desktop" ? "#fff" : "#a5a5a5",
                    }}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport("tablet")}
                    className="rounded-full px-2.5 py-0.5 font-mono text-[10px] cursor-pointer"
                    style={{
                      background:
                        viewport === "tablet"
                          ? "rgba(255,255,255,0.16)"
                          : "transparent",
                      color: viewport === "tablet" ? "#fff" : "#a5a5a5",
                    }}
                  >
                    Tablet
                  </button>
                </div>
                <a
                  href={activePad.demoPath}
                  className="rounded-full border border-white/18 bg-white/10 px-3 py-1 font-mono text-[10px] text-white hover:bg-white/20"
                >
                  Full Page
                </a>
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  className="rounded-full border border-white/18 px-3 py-1 font-mono text-[10px] text-white hover:bg-white/15 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex flex-1 justify-center overflow-hidden bg-[#101010]">
              <iframe
                key={activePad.id}
                src={activePad.previewUrl}
                title={activePad.title}
                className="h-full w-full border-0 bg-black transition-all duration-200"
                style={{
                  maxWidth: viewport === "tablet" ? 820 : "100%",
                  boxShadow:
                    viewport === "tablet"
                      ? "0 0 0 1px rgba(255,255,255,0.14)"
                      : "none",
                }}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
