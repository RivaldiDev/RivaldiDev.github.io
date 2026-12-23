/**
 * The sky of the tour (WebGL2, no dependencies): one star field flying out of one vanishing point,
 * from still points of light to lightspeed and back, with the tunnel, the burst of light it ends
 * in, and a far band of dust. One fixed canvas behind every layer. sky.ts decides what it shows;
 * this file only draws it.
 *
 * Cost. The stars are small quads at full resolution. Everything soft (tunnel, burst, dust) is
 * drawn into a small texture and scaled up: half size for the tunnel, a fifth when there is only
 * dust, and not at all while nothing in it changes. A sky that only drifts is drawn 30 times a second.
 */

export interface SkyState {
  /** Black behind the stars, 0 (page shows through) to 1. */
  cover: number;
  /** How bright the stars are. */
  stars: number;
  /** Streak length: 0 points of light, 1 lightspeed. */
  stretch: number;
  /** The part of `stretch` that belongs to the flight plan and not to how fast the reader scrolls. */
  run: number;
  /** The tunnel's walls and core. */
  tunnel: number;
  /** The burst of light on dropping out. */
  flash: number;
  /** The burst opening from its middle like an iris, onto what is behind it: 0 closed, 1 past the screen. */
  open: number;
  /** How far the camera has flown, in star depths: moves the stars with the scroll, both ways. */
  travel: number;
  /** How fast the stars also move by themselves, in star depths per second. */
  drift: number;
  /** The camera's roll, radians. */
  bank: number;
  /** How far it looks down: the whole sky moves up by this much of the screen's height. */
  pitch: number;
  /** The screen height the picture is laid out for (px): its middle, and the scale of everything in it. */
  high: number;
  /** Stars and dust only inside this radius (px) round the middle: seen through the hole. 0: everywhere. */
  mouth: number;
  /** The far band of dust: how bright, how far above the middle and how wide (in half diagonals). */
  dust: number;
  bandAt: number;
  bandWide: number;
}

export interface Sky {
  draw(s: SkyState, time: number, dt: number): void;
}

const STAR_VERT = `#version 300 es
in vec4 aStar;            // angle, distance from the axis (negative: a far star), phase along it, random
uniform vec2 uRes;
uniform float uDist, uStretch, uRun, uPx, uAlpha, uRoll, uTime, uMouth, uPitch, uDiag;
uniform vec4 uBand;       // roll, place, 1 / width, brightness
out vec2 vUv;
out float vA;
flat out float vRnd;
flat out float vBig;
void main() {
  float corner = float(gl_VertexID & 1), along = float(gl_VertexID >> 1);
  bool far = aStar.y < 0.;
  float own = .55 + .45 * aStar.w;
  float len = uStretch * own * (far ? .3 : 1.);
  // Speeds are whole sixteenths, so uDist can wrap at 16 without a jump.
  float f = fract(aStar.z + uDist * (far ? .0625 : .75 + floor(aStar.w * 8.) * .0625));
  // Runs on past the eye by its own length, so a streak has left the screen before it starts again.
  float z = 1. - f * (far ? .45 : 1. + uRun * own);
  float F = .19 * uDiag;
  float a = aStar.x + uRoll;
  vec2 dir = vec2(cos(a), sin(a));
  float dist = abs(aStar.y) * F;
  float rh = min(dist / max(z, .012), uDiag);
  float rt = min(dist / max(z + len, .012), uDiag);
  float near = 1. - clamp(z, 0., 1.);
  float isLine = smoothstep(0., .05, uStretch);
  vBig = far ? 0. : smoothstep(.86, .97, aStar.w) * (1. - isLine);
  float w = uPx * mix(.7, 1.5, aStar.w) * (far ? .85 : 1. + 1.3 * near * near) * (1. + 2.6 * vBig);
  float r = mix(rt - w, rh + w, along);
  vec2 p = dir * r + vec2(-dir.y, dir.x) * (corner * 2. - 1.) * w;
  gl_Position = vec4(p / uRes * 2. + vec2(0., uPitch * 2.), 0., 1.);
  vUv = vec2(corner * 2. - 1., along);
  vRnd = aStar.w;
  // Long lines spread the same light: many of them must not add up to white.
  vA = uAlpha * mix(.45, 1., aStar.w) * mix(1.5, .72, smoothstep(0., .3, uStretch));
  vA *= far ? .62 * smoothstep(0., .2, f) * (1. - smoothstep(.8, 1., f)) * (1. - .8 * smoothstep(.1, .6, uStretch))
            : smoothstep(0., .16, f) * (1. - smoothstep(.94, 1., f) * (1. - uRun));
  vA *= .84 + .16 * sin(uTime * (.7 + 1.9 * aStar.w) + aStar.z * 60.);
  // More of them show in the band of dust: it is a crowd of stars too far away to tell apart.
  vec2 at = dir * rh / (.5 * uDiag);
  float off = (dot(at, vec2(-sin(uBand.x), cos(uBand.x))) - uBand.y) * uBand.z;
  vA *= 1. + uBand.w * (exp(-off * off) * (far ? 1.6 : .5));
  if (uMouth > 0.) vA *= 1. - smoothstep(.62 * uMouth, .96 * uMouth, rh);
}`;

const STAR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in float vA;
flat in float vRnd;
flat in float vBig;
uniform float uStretch;
out vec4 outColor;
void main() {
  float y = vUv.y * 2. - 1.;
  float across = exp(-vUv.x * vUv.x * 3.2);
  float line = smoothstep(0., .75, vUv.y) * (1. - smoothstep(.97, 1., vUv.y));
  // The few bright ones: a small core in a faint halo.
  float d = vUv.x * vUv.x + y * y;
  float point = mix(across * exp(-y * y * 3.2), exp(-d * 26.) + .2 * exp(-d * 4.6), vBig);
  float i = min(1., vA * mix(point, across * line, smoothstep(0., .06, uStretch)));
  vec3 tint = mix(vec3(.80, .86, 1.), vec3(1., .99, .97), vRnd);
  outColor = vec4(tint * i, i);
}`;

const FULL_VERT = `#version 300 es
void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`;

// The soft light, into the small texture. The colour's square root is stored: 8 bits would band in the darks.
const SOFT_FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDist, uCover, uTunnel, uFlash, uOpen, uRoll, uTravel, uMouth, uPitch, uDiag;
uniform vec4 uBand;
out vec4 outColor;
float hash(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
const mat2 TURN = mat2(.8, .6, -.6, .8);
float cloud(vec3 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p.xy = TURN * p.xy * 2.03;
    p.z = p.z * 1.4 + 5.7;
    a *= .5;
  }
  return v / .9375;
}
void main() {
  vec2 p = (gl_FragCoord.xy - vec2(.5, .5 + uPitch) * uRes) / (.5 * uDiag);
  float r = max(length(p), 1e-3);
  float a = atan(p.y, p.x) + uRoll;
  vec2 c = vec2(cos(a), sin(a));
  vec3 col = vec3(0.);
  float cover = uCover;
  float shut = 1.;                              // 0 where the burst has opened
  if (uOpen > 0.) {
    float R = 1.75 * uOpen * uOpen;
    float ragged = r * (1. + .20 * (noise(vec3(c * 5., 2.)) - .5) + .26 * (noise(vec3(c * 30., 5.)) - .5));
    shut = smoothstep(.66 * R, R + .02, ragged);
    float rim = (ragged - R) / (.03 + .2 * R);
    col += uFlash * .8 * exp(-rim * rim) * (.35 + .75 * noise(vec3(c * 34., 9.)) + .5 * noise(vec3(c * 95., 4.))) * vec3(.95, .97, 1.);
    cover *= shut;
  }
  if (uTunnel > .003) {
    float d = .16 / r + uDist * 5.;             // depth along the tunnel
    float n = .45 * noise(vec3(c * 7., d * .9)) + .55 * noise(vec3(c * 26., d * .45));
    float fine = noise(vec3(c * 80., d * .3));
    float wall = pow(smoothstep(.36, .86, n), 1.6) * (.55 + .6 * fine);
    wall *= smoothstep(.02, .34, r) * (1. - .35 * smoothstep(.6, 1., r));
    float core = .55 * exp(-r * 13.) + .16 * exp(-r * 4.2);
    col += shut * uTunnel * (wall * .34 * vec3(.80, .87, 1.) + core * vec3(.92, .95, 1.));
  }
  if (uFlash > .002) {
    // Light breaking out of the vanishing point; the edges stay dark, so it is a burst, not a fog.
    float s = .05 + .3 * uFlash;
    float rays = .65 + .7 * noise(vec3(c * 18., 1.));
    col += shut * uFlash * (1.05 * exp(-r * r / (s * s)) + .5 * rays * exp(-r * 3.2)) * vec3(.95, .97, 1.);
  }
  if (uBand.w > .003) {
    // A band of far dust with dark lanes in it. It comes nearer, and changes, very slowly.
    vec2 q = mat2(cos(uBand.x), -sin(uBand.x), sin(uBand.x), cos(uBand.x)) * p;
    vec3 at = vec3(q * vec2(2.1, 3.6) * exp2(-uTravel * .1), uTravel * .16);
    float n = cloud(at + vec3(3.1, 7.7, 0.));
    float lane = cloud(at * vec3(1.5, 2.6, 1.) + vec3(11.3, 1.9, 4.));
    float off = (q.y - uBand.y + .16 * (n - .5)) * uBand.z;
    float band = exp(-off * off) * (.5 + .5 * exp(-q.x * q.x * 1.6));
    float dust = band * (.22 + 1.1 * smoothstep(.3, .75, n)) * (1. - .8 * smoothstep(.44, .66, lane) * exp(-off * off * 1.6));
    dust += .12 * smoothstep(.45, .8, lane);    // and thin wisps everywhere else
    if (uMouth > 0.) dust *= 1. - smoothstep(.5 * uMouth, .95 * uMouth, r);
    col += (uOpen > 0. ? 1. - shut : 1.) * uBand.w * dust * vec3(.90, .94, 1.);
  }
  col = 1. - exp(-col * 1.35);
  outColor = vec4(sqrt(col), cover);
}`;

const COMP_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uSoft;
uniform vec2 uScale, uMax; // screen px -> texture, and the last texel drawn
out vec4 outColor;
void main() {
  vec4 t = texture(uSoft, min(gl_FragCoord.xy * uScale, uMax));
  vec3 col = t.rgb * t.rgb;
  col += (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) - .5) / 255.;
  col = max(col, 0.);
  outColor = vec4(col, max(t.a, max(col.r, max(col.g, col.b))));
}`;

/** Where the count starts: well ahead, so flying back never takes it below zero. */
const START = 128;

export function initSky(): Sky | null {
  const canvas = document.createElement("canvas");
  canvas.id = "sky-gl";
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.glassSkip = "";
  canvas.className = "pointer-events-none fixed inset-0 -z-10 h-full w-full select-none";
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;

  const program = <N extends string>(vert: string, frag: string, names: readonly N[]) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
    return { p, u: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) as Record<N, WebGLUniformLocation | null> };
  };

  // The same stars on every visit. A third of them are far ones, which hardly move.
  const NEAR = window.innerWidth < 800 ? 620 : 1150;
  const COUNT = Math.round(NEAR * 1.6);
  const data = new Float32Array(COUNT * 4);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < COUNT; i++) {
    data[i * 4] = rnd() * Math.PI * 2;
    data[i * 4 + 1] = i < NEAR ? 0.1 + 1.5 * Math.sqrt(rnd()) : -(0.12 + 2.7 * Math.sqrt(rnd()));
    data[i * 4 + 2] = rnd();
    data[i * 4 + 3] = Math.pow(rnd(), 1.6);
  }

  /** Everything that lives on the GPU: made at the start, and again after a lost context. */
  const build = () => {
    const star = program(STAR_VERT, STAR_FRAG, ["uRes", "uDist", "uStretch", "uRun", "uPx", "uAlpha", "uRoll", "uTime", "uMouth", "uPitch", "uDiag", "uBand"]);
    const soft = program(FULL_VERT, SOFT_FRAG, ["uRes", "uDist", "uCover", "uTunnel", "uFlash", "uOpen", "uRoll", "uTravel", "uMouth", "uPitch", "uDiag", "uBand"]);
    const comp = program(FULL_VERT, COMP_FRAG, ["uSoft", "uScale", "uMax"]);
    const stars = gl.createVertexArray();
    gl.bindVertexArray(stars);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(star.p, "aStar");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(loc, 1);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { star, soft, comp, stars, none: gl.createVertexArray(), tex, fb: gl.createFramebuffer() };
  };

  let kit: ReturnType<typeof build>;
  let ratio = 1;
  let wide = 1; // the screen, px
  let tall = 1;
  // The state's `pitch` and `high`, as the shaders take them: how far up the vanishing point is from
  // the canvas's middle (in canvas heights), and the picture's diagonal (px).
  let lift = 0;
  let diag = 1;
  // The soft texture's size, and how much of it the last picture used.
  let texW = 2;
  let texH = 2;
  let usedW = 0;
  let usedH = 0;
  const resize = () => {
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2_200_000 / (vw * vh)));
    wide = vw;
    tall = vh;
    canvas.width = Math.round(vw * ratio);
    canvas.height = Math.round(vh * ratio);
    texW = Math.max(2, Math.ceil(canvas.width / 2));
    texH = Math.max(2, Math.ceil(canvas.height / 2));
    gl.bindTexture(gl.TEXTURE_2D, kit.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, texW, texH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, kit.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, kit.tex, 0);
    usedW = 0;
    stale = true;
  };

  let stale = true; // the canvas or the texture was emptied: draw whatever the state says
  let shown = false;
  let lost = false;
  let drifted = 0;
  let waited = 0;
  // What the last picture showed, to leave out work that would change nothing.
  let travel1 = NaN;
  let diag1 = NaN;
  let travel0 = NaN;
  let bank0 = NaN;
  let lift0 = NaN;
  let diag0 = NaN;
  let dust0 = NaN;
  let at0 = NaN;
  let wide0 = NaN;
  let cover0 = NaN;

  const drawSoft = (s: SkyState, dist: number, roll: number) => {
    const busy = s.tunnel > 0.003 || s.flash > 0.002;
    const w = busy ? texW : Math.ceil(canvas.width / 5);
    const h = busy ? texH : Math.ceil(canvas.height / 5);
    const same = !busy && s.open <= 0 && w === usedW && s.travel === travel0 && s.bank === bank0 && lift === lift0 && diag === diag0 && s.dust === dust0 && s.bandAt === at0 && s.bandWide === wide0 && s.cover === cover0;
    if (same) return;
    usedW = w;
    usedH = h;
    travel0 = s.travel;
    bank0 = s.bank;
    lift0 = lift;
    diag0 = diag;
    dust0 = s.dust;
    at0 = s.bandAt;
    wide0 = s.bandWide;
    cover0 = s.cover;
    const { p, u } = kit.soft;
    gl.bindFramebuffer(gl.FRAMEBUFFER, kit.fb);
    gl.viewport(0, 0, w, h);
    gl.useProgram(p);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform1f(u.uDist, dist % 512);
    gl.uniform1f(u.uCover, s.cover);
    gl.uniform1f(u.uTunnel, s.tunnel);
    gl.uniform1f(u.uFlash, s.flash);
    gl.uniform1f(u.uOpen, s.open);
    gl.uniform1f(u.uRoll, roll);
    gl.uniform1f(u.uTravel, s.travel);
    gl.uniform1f(u.uPitch, lift);
    gl.uniform1f(u.uDiag, (diag * w) / wide);
    gl.uniform1f(u.uMouth, s.mouth / (0.5 * diag));
    gl.uniform4f(u.uBand, s.bank, s.bandAt, 1 / s.bandWide, s.dust);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const render = (s: SkyState, time: number) => {
    const w = canvas.width;
    const h = canvas.height;
    const dist = START + s.travel + drifted;
    // The stars also turn a little by themselves at lightspeed.
    const roll = s.bank + ((drifted * 0.12) % (Math.PI * 2));
    gl.disable(gl.BLEND);
    gl.bindVertexArray(kit.none);
    const soft = s.tunnel > 0.003 || s.flash > 0.002 || s.dust > 0.003 || s.open > 0;
    if (soft) drawSoft(s, dist, roll);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    if (soft) {
      const { p, u } = kit.comp;
      gl.useProgram(p);
      gl.uniform2f(u.uScale, usedW / texW / w, usedH / texH / h);
      gl.uniform2f(u.uMax, (usedW - 0.5) / texW, (usedH - 0.5) / texH);
      gl.uniform1i(u.uSoft, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      gl.clearColor(0, 0, 0, s.cover);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    if (s.stars > 0.001) {
      const { p, u } = kit.star;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); // screen: overlaps never clip
      gl.useProgram(p);
      gl.bindVertexArray(kit.stars);
      gl.uniform2f(u.uRes, w, h);
      gl.uniform1f(u.uDist, dist % 16);
      gl.uniform1f(u.uStretch, s.stretch);
      gl.uniform1f(u.uRun, s.run);
      gl.uniform1f(u.uPx, 1.25 * Math.max(1, ratio));
      gl.uniform1f(u.uAlpha, s.stars);
      gl.uniform1f(u.uRoll, roll);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uPitch, lift);
      gl.uniform1f(u.uDiag, diag * ratio);
      gl.uniform1f(u.uMouth, s.mouth * ratio);
      gl.uniform4f(u.uBand, s.bank, s.bandAt, 1 / s.bandWide, Math.min(1, s.dust * 6));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, COUNT);
    }
  };

  try {
    kit = build();
  } catch (err) {
    console.warn("sky shader unavailable", err);
    return null;
  }
  resize();

  canvas.style.visibility = "hidden";
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault(); // asks the browser to give it back
    lost = true;
    canvas.style.visibility = "hidden";
    shown = false;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    try {
      kit = build();
      lost = false;
      resize();
    } catch {
      // Still no GPU: the page goes on without its sky.
      lost = true;
    }
  });
  window.addEventListener("resize", () => !lost && resize(), { passive: true });
  document.getElementById("hole-gl")?.after(canvas);

  return {
    draw(s, time, dt) {
      const show = !lost && (s.cover > 0.001 || s.stars > 0.001 || s.flash > 0.001 || s.dust > 0.003);
      if (show !== shown) {
        shown = show;
        stale = true;
        canvas.style.visibility = show ? "visible" : "hidden";
      }
      if (!show) return;
      lift = 0.5 - (s.high / tall) * (0.5 - s.pitch);
      diag = Math.hypot(wide, s.high);
      drifted += dt * s.drift;
      waited += dt;
      // Only drifting: half the frames are enough.
      if (!stale && s.travel === travel1 && diag === diag1 && s.drift < 0.1 && waited < 0.03) return;
      waited = 0;
      stale = false;
      travel1 = s.travel;
      diag1 = diag;
      render(s, time);
    },
  };
}
