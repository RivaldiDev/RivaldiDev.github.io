import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LAUNCHPADS } from "@/data/launchpads";

interface Props {
  openId: string | null;
  setOpenId: (id: string | null) => void;
  /** Keep the keyboard in the preview while it is open, and give it back afterwards to the build it
   *  was opened from (the scroll tour, where Tab would fly the page behind it). */
  holdFocus?: boolean;
}

/** The full-screen preview of one build. Drawn in document.body: a transformed parent would carry
 *  it along. While it is open the page does not scroll, and Escape closes it. */
export default function PreviewDialog({ openId, setOpenId, holdFocus = false }: Props) {
  const [viewport, setViewport] = useState<"desktop" | "tablet">("desktop");
  const activePad = LAUNCHPADS.find((p) => p.id === openId) ?? null;
  const dialog = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const opened = openId !== null;

  // Ahead of the effect below, so its cleanup gives the focus back while the page is still held:
  // the tour then knows that nobody tabbed there.
  useEffect(() => {
    if (!holdFocus || !opened) return;
    const from = document.querySelector<HTMLElement>(`[data-opens="${openId}"]`);
    const behind = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== dialog.current && !el.inert);
    for (const el of behind) el.inert = true;
    close.current?.focus({ preventScroll: true });
    return () => {
      for (const el of behind) el.inert = false;
      from?.focus({ preventScroll: true });
    };
    // Only on opening and closing: the preview can change to another build while it is open.
  }, [holdFocus, opened]);

  useEffect(() => {
    if (!openId) return;
    // The page scrolls on html (its overflow-x: clip keeps the body's from reaching the window).
    const de = document.documentElement;
    const prev = de.style.overflow;
    de.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    // Keys pressed inside the preview stay in its own window (same site, so it can be listened to).
    const inner = frame.current;
    const listen = () => inner?.contentWindow?.addEventListener("keydown", onKey);
    listen();
    inner?.addEventListener("load", listen);
    return () => {
      inner?.removeEventListener("load", listen);
      inner?.contentWindow?.removeEventListener("keydown", onKey);
      de.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [openId, setOpenId]);

  if (!activePad) return null;
  return createPortal(
    <div
      ref={dialog}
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
              ref={close}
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
              ref={frame}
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
    </div>,
    document.body,
  );
}
