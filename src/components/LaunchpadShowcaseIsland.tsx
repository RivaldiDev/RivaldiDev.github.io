import { useEffect, useState } from "react";
import { LAUNCHPADS, type LaunchpadItem } from "@/data/launchpads";

/** Marquee: two rows drifting opposite ways, the bright and dark builds mixed. */
const MARQUEE_ROWS = [
  ["pad-5", "pad-1", "pad-7", "pad-3", "pad-4", "pad-8", "pad-11", "pad-13"],
  ["pad-2", "pad-6", "pad-9", "pad-12", "pad-10", "pad-14", "pad-15"],
];
const byId = (id: string) => LAUNCHPADS.find((p) => p.id === id)!;

function MarqueeRow({ ids, reverse, onOpen }: { ids: string[]; reverse?: boolean; onOpen: (id: string) => void }) {
  const items = ids.map(byId);
  return (
    <div className="pad-marquee-row">
      <div className={`pad-marquee-track ${reverse ? "is-reverse" : ""}`}>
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
