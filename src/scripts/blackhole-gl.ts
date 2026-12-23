/**
 * Hero black hole rendered physically on the GPU (WebGL2, no dependencies).
 *
 * 1. Light paths. In Schwarzschild units (r_s = 1) a photon's path in its orbital
 *    plane obeys u'' + u = 1.5 u^2 with u = 1/r. We integrate that once on the CPU
 *    for 1024 impact parameters b and store u(phi) in a 16-bit texture. Every
 *    pixel is one photon: its screen distance from the centre is b, and its
 *    orbital plane is fixed by the camera direction and the pixel's direction on
 *    screen. Where that path crosses the disk plane (at phi0, then phi0 + pi) we
 *    read the disk. The second crossing is the lensed far side: the arch over the
 *    top and the thin ring under the shadow.
 * 2. Disk texture. Thin strands of 3D noise, stretched along each orbit, rotate at
 *    the Keplerian rate (inner orbits faster). Two copies run half a cycle apart
 *    and cross-fade, so the shear never winds up into a smear.
 * 3. Light. Relativistic Doppler beaming (g^3) brightens the approaching side,
 *    gravitational redshift dims the inner edge. Layers are composited in linear
 *    light, then one hue-preserving tone curve takes ember to cream to white.
 * 4. Bloom. A short downsample chain scatters the bright parts at several sizes.
 * 5. Cost. The canvas renders at a fraction of the screen resolution and adjusts
 *    that fraction from the measured frame rate.
 *
 * Output is premultiplied over a transparent canvas, so the site's dot starfield
 * shows around the hole and the shadow is opaque.
 */

const BC = 1.5 * Math.sqrt(3); // critical impact parameter (photon sphere), r_s = 1
const NB = 1024; // impact parameter samples
const NP = 512; // phi samples
const PHI_MAX = Math.PI * 2;
const X0 = 0.3; // table coordinate of b = BC
const SPAN = 37.4; // b range above BC
const U_CAPTURED = 1.5;
const U_ESCAPED = -0.5;

function xToB(x: number): number {
  if (x >= X0) {
    const s = (x - X0) / (1 - X0);
    return BC + SPAN * s * s;
  }
  const s = (X0 - x) / X0;
  return Math.max(0.03, BC * (1 - s * s));
}

/** u is stored as 16-bit fixed point over [U_ESCAPED, U_CAPTURED]. */
const U_LO = U_ESCAPED;
const U_RANGE = U_CAPTURED - U_ESCAPED;

/**
 * u(phi) for every b, integrated with RK4 from the observer at infinity.
 * Packed as two 8-bit channels (high byte, low byte): bilinear filtering of each
 * channel is linear, so hi + lo/255 still interpolates exactly, at 16-bit precision
 * (half floats band visibly once the fine strands magnify radius errors).
 */
function buildPathTable(): Uint8Array {
  const out = new Uint8Array(NB * NP * 2);
  const put = (idx: number, u: number) => {
    const v = Math.min(1, Math.max(0, (u - U_LO) / U_RANGE)) * 255;
    const hi = Math.floor(v);
    out[idx * 2] = hi;
    out[idx * 2 + 1] = Math.round((v - hi) * 255);
  };
  const sub = 4;
  const h = PHI_MAX / (NP - 1) / sub;
  const acc = (u: number) => 1.5 * u * u - u;
  for (let i = 0; i < NB; i++) {
    const b = xToB(i / (NB - 1));
    let u = 0;
    let w = 1 / b;
    let state = 0; // 0 travelling, 1 captured, 2 escaped
    put(i, 0);
    for (let j = 1; j < NP; j++) {
      if (state === 0) {
        for (let k = 0; k < sub; k++) {
          const k1u = w;
          const k1w = acc(u);
          const k2u = w + 0.5 * h * k1w;
          const k2w = acc(u + 0.5 * h * k1u);
          const k3u = w + 0.5 * h * k2w;
          const k3w = acc(u + 0.5 * h * k2u);
          const k4u = w + h * k3w;
          const k4w = acc(u + h * k3u);
          u += (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u);
          w += (h / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
          if (u >= 1) {
            state = 1;
            break;
          }
          if (u < 0) {
            state = 2;
            break;
          }
        }
      }
      put(j * NB + i, state === 1 ? U_CAPTURED : state === 2 ? U_ESCAPED : u);
    }
  }
  return out;
}

const VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0., 1.); }`;

const SCENE = `#version 300 es
precision highp float;
uniform sampler2D uPaths;
uniform vec2 uCenter;      // buffer px, origin bottom-left
uniform float uScale;      // buffer px per r_s
uniform float uTime;
uniform float uIncl;       // camera elevation above the disk plane (rad); below it when negative
uniform float uSpin;       // extra turn of the disk about its axis (rad), from dragging
uniform float uRoll;       // image roll (rad)
uniform vec2 uFade;        // left fade, buffer px [start, end]
out vec4 outColor;

const float PI = 3.14159265, TAU = 6.28318531;
const float BC = ${BC.toFixed(7)};
const float X0 = ${X0.toFixed(3)}, SPAN = ${SPAN.toFixed(3)};
const float NB = ${NB}., NP = ${NP}., PHI_MAX = TAU;
const float U_LO = ${U_LO.toFixed(2)}, U_RANGE = ${U_RANGE.toFixed(2)};
const float R_IN = 1.9, R_OUT = 16.0; // inner edge pulled in, as around a spinning hole

float bToX(float b) {
  return b >= BC ? X0 + (1. - X0) * sqrt((b - BC) / SPAN) : X0 - X0 * sqrt(max(0., 1. - b / BC));
}
float pathU(float x, float phi) {
  vec2 tc = vec2((x * (NB - 1.) + .5) / NB, (phi / PHI_MAX * (NP - 1.) + .5) / NP);
  vec2 v = texture(uPaths, tc).rg;
  return U_LO + U_RANGE * (v.x + v.y / 255.);
}

float hash31(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  float a = mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x);
  float b = mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x);
  float c = mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x);
  float d = mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x);
  return mix(mix(a, b, f.y), mix(c, d, f.y), f.z);
}

// Strands: thin across the radius, long along the orbit. Octaves too fine for
// the pixel footprint fade out instead of shimmering.
float strands(float lr, float ang, float fw) {
  vec2 c = vec2(cos(ang), sin(ang));
  float h = lr + .035 * (noise3(vec3(c * 2.2, lr * 5.)) - .5);
  float k0 = 1. - smoothstep(.5, 1.3, fw * 62.);
  float v = .36 * noise3(vec3(c * 1.5, h * 16.));
  v += .28 * mix(.5, noise3(vec3(c * 2.8, h * 62.)), k0);
  float k1 = 1. - smoothstep(.5, 1.3, fw * 190.);
  float k2 = 1. - smoothstep(.5, 1.3, fw * 330.);
  v += .2 * mix(.5, noise3(vec3(c * 4.5, h * 190.)), k1);
  v += .16 * mix(.5, noise3(vec3(c * 8., h * 330.)), k2);
  return v;
}

// Keplerian flow with two cross-faded phases (each resets while invisible).
float diskTexture(float r, float ang, float fw) {
  float omega = .55 * pow(R_IN / r, 1.5);
  const float P = 7.;
  float q = uTime / P;
  float t1 = fract(q), t2 = fract(q + .5);
  float w1 = 1. - abs(2. * t1 - 1.);
  float w2 = 1. - w1;
  float lr = log(r);
  float s1 = strands(lr, ang - omega * (t1 - .5) * P + floor(q) * 2.39, fw);
  float s2 = strands(lr, ang - omega * (t2 - .5) * P + floor(q + .5) * 2.39 + 1.1, fw);
  float m = s1 * w1 + s2 * w2;
  return .5 + (m - .5) / sqrt(w1 * w1 + w2 * w2); // keep contrast through the fade
}

vec4 disk(float u, vec3 n, float cosT, float fw) {
  if (u <= 0. || u >= .999) return vec4(0.);
  float r = 1. / u;
  if (r < R_IN - .5 || r > R_OUT + 3.) return vec4(0.);
  float ang = atan(n.z, n.x) + uSpin;
  float tex = diskTexture(r, ang, fw);
  float inner = smoothstep(R_IN - .2, R_IN + .3, r + .3 * (tex - .5));
  float outer = 1. - smoothstep(R_OUT - 5., R_OUT + 2., r + 2.5 * (tex - .5));
  float hot = pow(R_IN / max(r, R_IN), 1.7);
  float lip = exp(-abs(r - R_IN - .25) * 4.);
  float detail = exp2((tex - .55) * 6.);
  float beta = min(.6, sqrt(.5 / max(r - 1., .5)));
  float g = sqrt(1. - beta * beta) / (1. - beta * cosT);
  float flux = g * g * g * sqrt(max(0., 1. - u));
  float I = 1.8 * inner * outer * hot * (1. + .3 * lip) * detail * (.6 + .6 * flux);
  vec3 tint = mix(vec3(.9, .92, .96), vec3(.97, .97, .98), smoothstep(.05, 1.3, I + .25 * hot)); // Quiet Silver
  tint = mix(tint, vec3(1.), .7 * smoothstep(1.6, 4.5, I));
  float a = inner * outer * min(1., hot * 3. * detail);
  return vec4(I * tint, a); // linear light; tone-mapped once after compositing
}

// Tone curve on brightness only, so the hue set by tint() survives; the very
// top rolls into white.
vec3 tonemap(vec3 c) {
  float m = max(c.r, max(c.g, c.b));
  float mt = 1. - exp(-m * 1.7);
  vec3 col = c / max(m, 1e-4) * mt;
  return mix(col, vec3(mt), .65 * smoothstep(.72, 1., mt));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 pos = (frag - uCenter) / uScale;
  float cr = cos(uRoll), sr = sin(uRoll);
  pos = mat2(cr, sr, -sr, cr) * pos;
  // Seen from below the disk the picture is the one from above, mirrored top to bottom
  // (the same side still comes toward the camera).
  if (uIncl < 0.) pos.y = -pos.y;
  float b = max(length(pos), 1e-4);
  if (b > 24.) { outColor = vec4(0.); return; }
  vec2 e = pos / b;
  float sh = sin(abs(uIncl)), ch = cos(uIncl);
  vec3 eye = vec3(0., sh, ch);
  vec3 tang = vec3(e.x, e.y * ch, -e.y * sh);
  float phi0 = atan(max(abs(sh), 1e-3), -e.y * ch);
  float x = bToX(b);
  vec3 n1 = cos(phi0) * eye + sin(phi0) * tang;
  float L = -e.x * ch * b; // photon angular momentum about the disk axis (left side approaches)
  float u1 = pathU(x, phi0);
  float u2 = pathU(x, phi0 + PI);
  // Pixel footprint in log radius on the disk, per image, so strands finer than a
  // pixel fade out instead of shimmering (the edge-on band compresses radius a lot).
  float fw1 = min(fwidth(log(1. / clamp(u1, .02, 1.))), 1.);
  float fw2 = min(fwidth(log(1. / clamp(u2, .02, 1.))), 1.);

  float px = 1. / uScale;
  // The lensed far side loses light, most of all right at the photon ring.
  vec4 back = disk(u2, -n1, clamp(L * u2, -1., 1.), fw2) * (.5 * mix(.2, 1., smoothstep(.01, .12, b - BC)));
  vec3 col = back.rgb;
  float a = back.a;

  float d = b - BC;
  float ring = exp(-abs(d) / max(1.2 * px, .004)) * 1.25 + .3 * exp(-abs(d) / .06) + .09 * exp(-abs(d) / .3);
  col += vec3(.86, .87, .9) * ring * 1.3 * (1. - .28 * e.x * ch);

  float shadow = 1. - smoothstep(BC - 1.5 * px, BC + .5 * px, b);
  a = max(a, shadow);

  vec4 front = disk(u1, n1, clamp(L * u1, -1., 1.), fw1);
  col = col * (1. - front.a) + front.rgb;
  a = a * (1. - front.a) + front.a;

  col = tonemap(col);
  a = max(a, max(col.r, max(col.g, col.b)));
  float fade = smoothstep(uFade.x, uFade.y, frag.x);
  outColor = vec4(col, a) * fade;
}`;

const DOWN = `#version 300 es
precision mediump float;
uniform sampler2D uSrc;
uniform vec2 uTexel;
uniform vec2 uDst;
uniform float uThreshold;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uDst;
  vec2 d = uTexel;
  vec3 s = texture(uSrc, uv + vec2(-d.x, -d.y)).rgb + texture(uSrc, uv + vec2(d.x, -d.y)).rgb
         + texture(uSrc, uv + vec2(-d.x, d.y)).rgb + texture(uSrc, uv + vec2(d.x, d.y)).rgb;
  s *= .25;
  if (uThreshold > 0.) s *= smoothstep(uThreshold, uThreshold + .55, max(s.r, max(s.g, s.b)));
  outColor = vec4(s, 1.);
}`;

const FINAL = `#version 300 es
precision mediump float;
uniform sampler2D uBase, uG1, uG2, uG3;
uniform vec2 uRes;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec4 base = texture(uBase, uv);
  vec3 glow = .2 * texture(uG1, uv).rgb + .3 * texture(uG2, uv).rgb + .5 * texture(uG3, uv).rgb;
  glow *= vec3(.62, .63, .66);
  // Screen blend keeps every channel below 1, so nothing clips and the silver stays neutral.
  vec3 col = 1. - (1. - base.rgb) * (1. - min(glow, vec3(1.)));
  float n = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) - .5;
  col = max(col + n / 255., 0.);
  // Premultiplied output: alpha must cover the brightest channel.
  float a = max(base.a, max(col.r, max(col.g, col.b)));
  outColor = vec4(col, a);
}`;

interface Target {
  fb: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
}

/**
 * The flight into the hole (tour/dive.ts, only on the tour page).
 * `on`: the hole stays put on scroll instead of drifting up. `t`: 0 at rest, 1 inside. The camera
 * swings up over the disk until the hole faces it, then falls in: the shadow swallows the screen.
 */
export interface HoleDive {
  on: boolean;
  t: number;
  /** The screen height to place the hole by, while the tour glides to a new one. 0: the real one. */
  high: number;
}
export const holeDive: HoleDive = { on: false, t: 0, high: 0 };
const ease = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export interface BlackHoleGL {
  destroy(): void;
}

/** Resting pose: nearly edge-on, tipped a little, as in the hero composition. */
const REST_INCL = 0.1;
const REST_ROLL = -0.17;
const MAX_INCL = 1.25; // about 72°: the disk reads as a ring, the hole still shows its lensed arc
/** After this long without a touch, the view eases back to its resting pose. */
const RETURN_AFTER = 3500;

export function initBlackHoleGL(
  canvas: HTMLCanvasElement,
  onLost: () => void,
  /** Element whose drags turn the hole (the hero). Dragging is the only control: no zoom. */
  dragArea?: HTMLElement | null,
): BlackHoleGL | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const program = (frag: string) => {
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, "aPos");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
    const uni: Record<string, WebGLUniformLocation | null> = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i)!;
      uni[info.name] = gl.getUniformLocation(p, info.name);
    }
    return { p, uni };
  };

  let scene: ReturnType<typeof program>;
  let down: ReturnType<typeof program>;
  let final: ReturnType<typeof program>;
  try {
    scene = program(SCENE);
    down = program(DOWN);
    final = program(FINAL);
  } catch (err) {
    console.warn("black hole shader unavailable", err);
    return null;
  }

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const paths = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, paths);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, NB, NP, 0, gl.RG, gl.UNSIGNED_BYTE, buildPathTable());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const makeTarget = (): Target => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer()!;
    return { fb, tex, w: 0, h: 0 };
  };
  const sizeTarget = (t: Target, w: number, h: number) => {
    t.w = Math.max(1, w);
    t.h = Math.max(1, h);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  };
  const frame = makeTarget();
  const glow = Array.from({ length: 5 }, makeTarget);

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let quality = 1;
  let ratio = 1;
  let vw = 0;
  let vh = 0;
  let time = 0;
  let last = 0;
  let raf = 0;
  let lost = false;
  let blank = false;

  // Drag to turn: sideways spins the disk about its axis, up and down tilts the camera over
  // it (as far as face-on, either side). The motion carries on and dies away after release,
  // and a while later the view eases back to rest. There is no zoom.
  const view = { incl: REST_INCL, spin: 0, vIncl: 0, vSpin: 0 };
  let dragging = false;
  let dragId = -1;
  let px0 = 0;
  let py0 = 0;
  let lastMove = 0;
  let touchedAt = -Infinity;

  const resize = () => {
    vw = Math.max(1, window.innerWidth);
    vh = Math.max(1, window.innerHeight);
    ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2_200_000 / (vw * vh))) * quality;
    const w = Math.max(2, Math.round(vw * ratio));
    const h = Math.max(2, Math.round(vh * ratio));
    canvas.width = w;
    canvas.height = h;
    sizeTarget(frame, w, h);
    glow.forEach((t, i) => sizeTarget(t, w >> (i + 1), h >> (i + 1)));
  };

  /** Same placement rules as the 2D fallback: right of the copy, parallax on scroll. */
  const geometry = () => {
    const desktop = vw >= 1024;
    const high = holeDive.high || vh;
    let cx = desktop ? vw * 0.7 : vw * 0.52;
    let cy = (desktop ? high * 0.48 : high * 0.74) - (holeDive.on ? 0 : (window.scrollY || 0) * 0.78);
    let shadowPx = desktop ? Math.min(vw * 0.085, high * 0.15) : Math.min(vw * 0.15, high * 0.085);
    if (holeDive.t > 0) {
      const centre = ease(0, 0.7, holeDive.t);
      cx += (vw / 2 - cx) * centre;
      cy += (high / 2 - cy) * centre;
      // An even fall: each step of the scroll makes it larger by the same factor.
      shadowPx *= Math.pow((Math.hypot(vw, high) * 0.56) / shadowPx, Math.pow(holeDive.t, 1.5));
    }
    return { cx, cy, shadowPx, desktop };
  };

  /** Draws one frame; returns the hole's centre (CSS px from the top), or null when off screen. */
  const draw = (): number | null => {
    const { cx, cy, shadowPx, desktop } = geometry();
    const reach = shadowPx * 6;
    const inside = holeDive.t >= 1;
    if (inside || cy < -reach || cy > vh + reach) {
      if (!blank) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        blank = true;
      }
      return null;
    }
    blank = false;
    const w = frame.w;
    const h = frame.h;

    gl.bindFramebuffer(gl.FRAMEBUFFER, frame.fb);
    gl.viewport(0, 0, w, h);
    gl.useProgram(scene.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, paths);
    gl.uniform1i(scene.uni.uPaths, 0);
    gl.uniform2f(scene.uni.uCenter, cx * ratio, (vh - cy) * ratio);
    gl.uniform1f(scene.uni.uScale, ((shadowPx / BC) * ratio));
    gl.uniform1f(scene.uni.uTime, time);
    gl.uniform1f(scene.uni.uIncl, view.incl + (1.32 - view.incl) * ease(0, 0.75, holeDive.t));
    gl.uniform1f(scene.uni.uSpin, view.spin + 1.6 * holeDive.t);
    gl.uniform1f(scene.uni.uRoll, REST_ROLL);
    // The disk fades out behind the copy, until the copy has gone.
    const open = ease(0.05, 0.45, holeDive.t) * vw * 0.6;
    const fade = desktop ? [(vw * 0.3 - open) * ratio, (vw * 0.52 - open) * ratio] : [-2, -1];
    gl.uniform2f(scene.uni.uFade, fade[0], fade[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(down.p);
    gl.uniform1i(down.uni.uSrc, 0);
    let src = frame;
    glow.forEach((t, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
      gl.viewport(0, 0, t.w, t.h);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform2f(down.uni.uTexel, 1 / src.w, 1 / src.h);
      gl.uniform2f(down.uni.uDst, t.w, t.h);
      gl.uniform1f(down.uni.uThreshold, i === 0 ? 0.18 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      src = t;
    });

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(final.p);
    const bind = (unit: number, t: Target, name: string) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.uniform1i(final.uni[name], unit);
    };
    bind(0, frame, "uBase");
    bind(1, glow[0], "uG1");
    bind(2, glow[2], "uG2");
    bind(3, glow[4], "uG3");
    gl.uniform2f(final.uni.uRes, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
    return cy;
  };

  // Frame-rate driven resolution: drop 15% after two slow seconds, creep back up when smooth.
  // Only judged while the hole is mostly on screen and the page is not scrolling: a slow frame
  // during a scroll is usually the rest of the page, and a resize (new canvas and textures)
  // then only adds to it. At most one resize every 3 s.
  let winStart = 0;
  let winFrames = 0;
  let slow = 0;
  let fast = 0;
  let lastScroll = 0;
  let lastResize = 0;
  // Frame rates measured while the page is still loading are not the GPU's real speed: they
  // dropped the resolution on cold visits, and it took many seconds to climb back. Measure only
  // once the loading screen has gone and the page has settled.
  const w = window as Window & { siteReady?: () => boolean };
  let adaptFrom = w.siteReady && !w.siteReady() ? Infinity : performance.now() + 1500;
  if (adaptFrom === Infinity) {
    window.addEventListener("site:ready", () => (adaptFrom = performance.now() + 1500), { once: true });
  }
  let announced = false;

  const adapt = (now: number, cy: number) => {
    if (now < adaptFrom || now - lastScroll < 600 || cy < vh * 0.15 || cy > vh * 0.9 || now - lastResize < 3000) {
      winStart = 0;
      return;
    }
    if (!winStart) {
      winStart = now;
      winFrames = 0;
      return;
    }
    winFrames++;
    if (now - winStart < 1000) return;
    const fps = (winFrames * 1000) / (now - winStart);
    slow = fps < 48 ? slow + 1 : 0;
    fast = fps > 57 ? fast + 1 : 0;
    const before = lastResize;
    if (slow >= 2 && quality > 0.4) {
      quality = Math.max(0.4, quality * 0.85);
      resize();
      lastResize = now;
      slow = fast = 0;
    } else if (fast >= 8 && quality < 1) {
      quality = Math.min(1, quality * 1.06);
      resize();
      lastResize = now;
      slow = fast = 0;
    }
    // A resize empties the canvas until the next frame: a blink, when the hole fills the screen.
    if (holeDive.on && lastResize !== before) draw();
    winStart = now;
    winFrames = 0;
  };

  /** Moves the view on by dt seconds: carry-on after a drag, then the way back to rest. */
  const settle = (now: number, dt: number) => {
    if (dragging || !dt) return;
    const carry = Math.exp(-dt * 3.2);
    view.vIncl *= carry;
    view.vSpin *= carry;
    view.incl = Math.max(-MAX_INCL, Math.min(MAX_INCL, view.incl + view.vIncl * dt));
    view.spin += view.vSpin * dt;
    if (now - touchedAt > RETURN_AFTER) {
      const k = 1 - Math.exp(-dt * 1.6);
      view.incl += (REST_INCL - view.incl) * k;
      // The disk looks the same a whole turn on: unwind by the shortest way.
      const off = Math.atan2(Math.sin(view.spin), Math.cos(view.spin));
      view.spin = off * (1 - k);
    }
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden || lost) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time += dt;
    settle(now, dt);
    const cy = draw();
    // Off screen there is nothing to measure: restart the measuring window.
    if (cy !== null) adapt(now, cy);
    else winStart = 0;
    if (!announced) {
      announced = true;
      window.dispatchEvent(new Event("bh:frame"));
    }
  };

  const onResize = () => {
    resize();
    draw();
  };
  const onScroll = () => {
    lastScroll = performance.now();
    if (reduced) draw();
  };
  const onVisibility = () => {
    last = 0;
    winStart = 0;
  };
  const onLostCtx = (e: Event) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    canvas.style.display = "none";
    onLost();
  };

  /** Is this viewport point over the hole and its disk (an ellipse round them)? */
  const overHole = (x: number, y: number) => {
    if (holeDive.t > 0.02) return false;
    const { cx, cy, shadowPx } = geometry();
    const dx = (x - cx) / (shadowPx * 5.6);
    const dy = (y - cy) / (shadowPx * (2.2 + 2.6 * Math.abs(Math.sin(view.incl))));
    return dx * dx + dy * dy < 1;
  };
  const ignore = (t: EventTarget | null) =>
    t instanceof Element && !!t.closest("a, button, input, textarea, select, label, [data-glass-host], [data-no-drag]");
  const onDown = (e: PointerEvent) => {
    if (dragging || e.button !== 0 || ignore(e.target) || !overHole(e.clientX, e.clientY)) return;
    dragging = true;
    dragId = e.pointerId;
    px0 = e.clientX;
    py0 = e.clientY;
    lastMove = e.timeStamp;
    view.vIncl = view.vSpin = 0;
    touchedAt = performance.now();
    dragArea?.setPointerCapture?.(e.pointerId);
    dragArea?.classList.add("is-dragging-hole");
    if (e.pointerType === "mouse") e.preventDefault(); // no text selection
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) {
      if (e.pointerType === "mouse" && dragArea) {
        dragArea.classList.toggle("over-hole", !ignore(e.target) && overHole(e.clientX, e.clientY));
      }
      return;
    }
    if (e.pointerId !== dragId) return;
    const { shadowPx } = geometry();
    const dx = e.clientX - px0;
    // Touch keeps vertical swipes for scrolling the page (touch-action: pan-y), so a finger
    // only spins; a mouse or pen also tilts.
    const dy = e.pointerType === "touch" ? 0 : e.clientY - py0;
    px0 = e.clientX;
    py0 = e.clientY;
    const turn = 1 / (shadowPx * 4); // a drag across the disk is about a full half-turn
    const dSpin = -dx * turn * 1.6;
    const dIncl = dy * turn;
    view.spin += dSpin;
    view.incl = Math.max(-MAX_INCL, Math.min(MAX_INCL, view.incl + dIncl));
    const dt = Math.max(0.008, (e.timeStamp - lastMove) / 1000);
    lastMove = e.timeStamp;
    // Release speed, smoothed over the last few moves.
    view.vSpin = view.vSpin * 0.6 + (dSpin / dt) * 0.4;
    view.vIncl = view.vIncl * 0.6 + (dIncl / dt) * 0.4;
    touchedAt = performance.now();
    if (reduced) draw();
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== dragId) return;
    dragging = false;
    dragArea?.classList.remove("is-dragging-hole");
    // A pause before letting go means no fling.
    if (e.timeStamp - lastMove > 90) view.vIncl = view.vSpin = 0;
    if (reduced) view.vIncl = view.vSpin = 0;
    touchedAt = performance.now();
  };
  if (dragArea) {
    dragArea.addEventListener("pointerdown", onDown);
    dragArea.addEventListener("pointermove", onMove, { passive: true });
    dragArea.addEventListener("pointerup", onUp);
    dragArea.addEventListener("pointercancel", onUp);
    dragArea.addEventListener("pointerleave", () => dragArea.classList.remove("over-hole"));
  }

  resize();
  time = 4.2; // start mid-cycle so the first frame already has a settled flow
  draw();
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onLostCtx);
  if (!reduced) raf = requestAnimationFrame(tick);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLostCtx);
      dragArea?.removeEventListener("pointerdown", onDown);
      dragArea?.removeEventListener("pointermove", onMove);
      dragArea?.removeEventListener("pointerup", onUp);
      dragArea?.removeEventListener("pointercancel", onUp);
    },
  };
}
