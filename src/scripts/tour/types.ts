/** One frame of the flight, the same for every stage. */
export interface Frame {
  /** The camera's place on the flight plan, in screens (plan.ts). Eased: it glides after the scroll. */
  y: number;
  /** Its speed, screens per second (signed: negative flying back). */
  v: number;
  vw: number;
  /** The height the picture is laid out for: it glides after the screen's when a phone's address bar moves. */
  vh: number;
  /** Seconds since the tour began, for motion that goes on by itself. */
  time: number;
  dt: number;
  /** Below 800 px wide. */
  small: boolean;
}

export interface Stage {
  /** Reads layout. Called at the start, on resize, and while `vh` glides; never read layout in draw(). */
  measure?(f: Frame): void;
  /** Writes styles (transform and opacity only) for this frame. Called every frame. */
  draw(f: Frame): void;
  /** Where keyboard focus on something inside this stage should fly to, in screens. */
  focus?(el: Element): number | null;
}

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0 to 1 as x goes from a to b, linear. */
export const span = (a: number, b: number, x: number) => clamp01((x - a) / (b - a));
/** The same, eased at both ends. */
export const smooth = (a: number, b: number, x: number) => {
  const t = span(a, b, x);
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A build's preview is open over the page (PreviewDialog stops the scroll like this). */
export const previewOpen = () => document.documentElement.style.overflow === "hidden";

/** Writes an inline style only when it changed. */
const written = new WeakMap<HTMLElement, Record<string, string>>();
export const put = (el: HTMLElement, prop: "transform" | "opacity" | "pointerEvents" | "zIndex" | "willChange", value: string) => {
  let m = written.get(el);
  if (!m) written.set(el, (m = {}));
  if (m[prop] === value) return;
  m[prop] = value;
  el.style[prop] = value;
};
/** Out of the picture, but still there for the keyboard: moved off the screen, not `hidden`. */
export const away = (el: HTMLElement) => {
  put(el, "opacity", "0");
  put(el, "pointerEvents", "none");
  put(el, "transform", "translate3d(0,-300vh,0)");
  put(el, "willChange", "");
};
