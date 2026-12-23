/// <reference types="astro/client" />
import { useState } from "react";
import type { ImageMetadata } from "astro";
import { LAUNCHPADS, type LaunchpadItem } from "@/data/launchpads";
import PreviewDialog from "@/components/PreviewDialog";

/** Pictures the tour has of its own, by file name (pad-3-640): builds are far larger here than on
 *  the ordinary home page. Two still need a large one: their coins' logos come from the web. */
const OWN = Object.fromEntries(
  Object.entries(import.meta.glob<ImageMetadata>("./thumbs/*.webp", { eager: true, import: "default" })).map(([path, image]) => [
    path.replace(/^.*\/|\.webp$/g, ""),
    image.src,
  ]),
);
/** The build's picture in every size there is. Where the shared one shows a developer's notice
 *  (Parley, Ticker, Apogee), the tour's own replaces it at every size. */
const srcSet = ({ id, thumb }: LaunchpadItem) =>
  [480, 640, 960, 1600]
    .map((w) => {
      const shared = w === 1600 ? null : w === 960 ? thumb : thumb.replace(".webp", `-${w}.webp`);
      const src = OWN[`${id}-${w}`] ?? shared;
      return src && `${src} ${w}w`;
    })
    .filter(Boolean)
    .join(", ");

/**
 * Every launchpad build. On its own this is an ordinary grid; on the scroll tour the camera flies
 * past the same cards (scripts/tour/builds.ts), which moves them by inline style, loads their
 * images and counts them. That can start before React does: suppressHydrationWarning marks what
 * it writes to, and nothing here sets those again.
 */
export default function TourBuilds() {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <section id="projects" className="tour-builds px-5 py-20" data-glass-skip="" suppressHydrationWarning>
      <h2 className="type-section text-center text-[#f5f5f5]" suppressHydrationWarning>
        Launchpad Previews
      </h2>
      <ul className="mx-auto mt-10 grid max-w-6xl gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {LAUNCHPADS.map((pad) => (
          <li key={pad.id} className="tour-build relative" suppressHydrationWarning>
            <button
              type="button"
              data-opens={pad.id}
              onClick={() => setOpenId(pad.id)}
              aria-label={`Open preview for ${pad.name}, ${pad.title}`}
              className="tour-build-screen relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[16px] bg-[#101010]"
            >
              <img
                src={OWN[`${pad.id}-960`] ?? pad.thumb}
                // The tour sets `sizes` to the screen's real width.
                srcSet={srcSet(pad)}
                sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) 46vw, 368px"
                alt=""
                width={960}
                height={600}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover object-top"
                suppressHydrationWarning
              />
              <span className="tour-build-gloss hidden" aria-hidden="true" suppressHydrationWarning />
              <span className="tour-build-shade hidden" aria-hidden="true" suppressHydrationWarning />
            </button>
            {/* Clicking the words does what the screen does; the keyboard has the screen's button. */}
            <div className="tour-build-caption mt-3 px-1" onClick={() => setOpenId(pad.id)} suppressHydrationWarning>
              <h3 className="type-card-title text-[#f5f5f5]">{pad.name}</h3>
              <p className="type-caption">{pad.title}</p>
              <span className="tour-build-open hidden" aria-hidden="true">
                Open preview
              </span>
              <noscript>
                <a href={pad.demoPath} className="type-caption underline">
                  Open {pad.name}
                </a>
              </noscript>
            </div>
          </li>
        ))}
      </ul>
      <div className="tour-builds-hud hidden" aria-hidden="true" suppressHydrationWarning>
        <span className="tour-builds-fade" suppressHydrationWarning />
        <span>Launchpad Previews</span>
        <i>
          <b suppressHydrationWarning />
        </i>
        <span className="tour-builds-count" suppressHydrationWarning>
          {`01 / ${LAUNCHPADS.length}`}
        </span>
      </div>
      <PreviewDialog openId={openId} setOpenId={setOpenId} holdFocus />
    </section>
  );
}
