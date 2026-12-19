import { useEffect, useMemo, useState } from "react";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { LAUNCHPADS, type LaunchpadItem } from "@/data/launchpads";

const FILTERS = ["All", "Solana", "Robinhood Chain", "HyperEVM"] as const;
type FilterKey = (typeof FILTERS)[number];

export default function LaunchpadShowcaseIsland() {
  const [filter, setFilter] = useState<FilterKey>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "tablet">("desktop");

  const filterOptions = useMemo(
    () =>
      FILTERS.map((f) => {
        const count =
          f === "All"
            ? LAUNCHPADS.length
            : LAUNCHPADS.filter((p) => p.chains.includes(f)).length;
        return { value: f, label: `${f} (${count})` };
      }),
    []
  );

  const visible = useMemo(() => {
    if (filter === "All") return LAUNCHPADS;
    return LAUNCHPADS.filter((p) => p.chains.includes(filter));
  }, [filter]);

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
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="type-section text-[#fff8ee]">Launchpad Previews</h2>

        <div className="overflow-x-auto thin-scroll">
          <GlassTabs<FilterKey>
            aria-label="Filter projects by network"
            value={filter}
            onValueChange={setFilter}
            options={filterOptions}
            size="sm"
            highlightClassName="bg-white/20"
            className="bg-white/[0.06]"
          />
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
        {visible.map((pad, idx) => {
          const isFeatured = filter === "All" && idx === 0;
          if (isFeatured) {
            return (
              <div key={pad.id} className="md:col-span-2">
                <GlassCard
                  blur={1}
                  tint={0.34}
                  className="overflow-hidden rounded-[24px]"
                >
                  <div className="relative z-10 grid h-full grid-cols-1 md:grid-cols-12">
                    <button
                      type="button"
                      onClick={() => setOpenId(pad.id)}
                      aria-label={`Open preview for ${pad.title}`}
                      className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#08080a] cursor-pointer md:col-span-7 md:aspect-auto md:min-h-[340px] md:border-b-0 md:border-r"
                    >
                      <img
                        src={pad.thumb}
                        alt={pad.title}
                        width={960}
                        height={600}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.025]"
                      />
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity duration-200 group-hover:bg-black/45 group-hover:opacity-100">
                        <span className="rounded-full border border-[#fde6be]/40 bg-black/80 px-4 py-1.5 text-[12px] font-medium text-[#fff8ee] backdrop-blur-md">
                          Open Preview
                        </span>
                      </span>
                    </button>

                    <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#f8c883] tabular-nums">
                            {pad.num}
                          </span>
                          {pad.chains.map((chain) => (
                            <span
                              key={chain}
                              className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#d4d4d8]"
                            >
                              {chain}
                            </span>
                          ))}
                        </div>

                        <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[#fff8ee] sm:text-[1.7rem]">
                          {pad.title}
                        </h3>
                        <p className="mt-2 font-mono text-[11px] text-[#a19c94]">
                          {pad.model}
                        </p>
                        <p className="mt-4 text-[15px] leading-[1.55] text-[#c4c0ba]">
                          {pad.summary}
                        </p>
                      </div>

                      <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-5">
                        <GlassButton
                          size="md"
                          material="tinted"
                          onClick={() => setOpenId(pad.id)}
                          className="flex-1 bg-[#fde6be] text-[#090705]"
                        >
                          Open Preview
                        </GlassButton>
                        <GlassButton
                          asChild
                          size="md"
                          tint={0.36}
                          className="text-[#fff8ee]"
                        >
                          <a href={pad.demoPath}>Full Page</a>
                        </GlassButton>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </div>
            );
          }

          return (
            <GlassCard
              key={pad.id}
              blur={1}
              tint={0.34}
              className="flex h-full flex-col overflow-hidden rounded-[24px]"
            >
              <button
                type="button"
                onClick={() => setOpenId(pad.id)}
                aria-label={`Open preview for ${pad.title}`}
                className="group relative z-10 block aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#08080a] cursor-pointer"
              >
                <img
                  src={pad.thumb}
                  alt={pad.title}
                  width={960}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity duration-200 group-hover:bg-black/45 group-hover:opacity-100">
                  <span className="rounded-full border border-[#fde6be]/40 bg-black/80 px-4 py-1.5 text-[12px] font-medium text-[#fff8ee] backdrop-blur-md">
                    Open Preview
                  </span>
                </span>
              </button>

              <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#f8c883] tabular-nums">
                    {pad.num}
                  </span>
                  {pad.chains.map((chain) => (
                    <span
                      key={chain}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-[#d4d4d8]"
                    >
                      {chain}
                    </span>
                  ))}
                </div>

                <h3 className="type-card-title mt-3 text-[#fff8ee]">{pad.title}</h3>
                <p className="mt-1 font-mono text-[11px] text-[#a19c94]">
                  {pad.model}
                </p>
                <p className="mt-2.5 flex-1 text-[14px] leading-[1.52] text-[#c0bcc6]">
                  {pad.summary}
                </p>

                <div className="mt-5 flex items-center gap-2.5 border-t border-white/10 pt-4">
                  <GlassButton
                    size="sm"
                    material="tinted"
                    onClick={() => setOpenId(pad.id)}
                    className="flex-1 bg-[#fde6be] text-[#090705]"
                  >
                    Open Preview
                  </GlassButton>
                  <GlassButton
                    asChild
                    size="sm"
                    tint={0.36}
                    className="text-[#fff8ee]"
                  >
                    <a href={pad.demoPath}>Full Page</a>
                  </GlassButton>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {activePad && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/85 p-2 backdrop-blur-md sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePad.title}
          onClick={() => setOpenId(null)}
        >
          <div
            className="mx-auto flex h-full w-full max-w-[1440px] flex-col overflow-hidden rounded-[20px] border border-white/15 bg-[#0a0a0c]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-2 border-b border-white/12 bg-[#0a0a0c] px-3 py-2.5 sm:px-4">
              <div className="mr-1 flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#f8c883] tabular-nums">
                  {activePad.num}
                </span>
                <span className="max-w-[180px] truncate text-[12px] font-medium text-[#fff8ee] sm:max-w-none">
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
                      className="shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer"
                      style={{
                        background: on ? "#fde6be" : "rgba(255,255,255,0.06)",
                        color: on ? "#090705" : "#a1a1aa",
                        fontWeight: on ? 600 : 400,
                      }}
                    >
                      {p.num}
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
                      color: viewport === "desktop" ? "#fff" : "#a1a1aa",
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
                      color: viewport === "tablet" ? "#fff" : "#a1a1aa",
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

            <div className="flex flex-1 justify-center overflow-hidden bg-[#050507]">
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
