// The desk. Every object is a cut-out from a real photo, placed at true size and depth in metres,
// then lit, shadowed, reflected and focused per pixel. Plain WebGL 2, no 3D library.
import { about, image, pointer, prefs, progress, theme, work } from './desk-state';
import { drawCode, drawProject, drawTerminal } from './screens.js';
import {
  drawAbout,
  drawExperience,
  drawTools,
  drawPhonePage,
  toolAt,
  toolTop,
  toolInfo,
} from './chapters.js';
import { VS, FS, PHOTO, DESK } from './shaders.js';

/* ---------------------------------------------------------------- layout, in metres */
const LAPTOP = { x: 0.03, z: -2.965, w: 0.36, d: 0.252 };
const LID_H = (LAPTOP.w * 312) / 452;
const LAMP = { x: 0.43, z: -3.06, h: 0.6 };
const PLANT = { x: -0.44, z: -3.04, h: 0.5 };
const PHONE = { x: -0.25, z: -2.85, w: 0.0786, h: 0.158, lean: 0.34, lift: 0.036 }; // on its stand, facing us
const NOTE = { x: 0.4, z: -2.66, w: 0.3, d: 0.212, yaw: -0.1 };
const SPECS = {
  x: -0.345,
  z: -2.73,
  w: 0.158,
  h: 0.0711,
  sink: 0.0032,
  feet: [
    [0.012, -0.002, 0.02, 0.003],
    [-0.036, -0.022, 0.018, 0.003],
  ],
};
const BULB = [LAMP.x, DESK.y + LAMP.h * 0.66, LAMP.z];
const FLOOR = DESK.y - 0.73;

// One framing per chapter. t: what we look at, w and v: how many metres around it must fit in the frame, d: distance,
// h: lens height above the desk, pitch: how far the lens looks down, A: aperture, words: which side the text is on.
// at: where the subject sits on a wide screen (share of width and height), clear of the words. Without it the framing
// is centred in the room the words leave. The camera moves up to whatever a chapter is about, like the first version
// of the site did; nothing is ever faded out on the way.
// haze: daylight flaring over the window frame, so its black bars don't cut through the words. tall: changes for upright screens.
// slide: how far neighbours stand further aside (metres) while the camera is close, so the words have clear room right
// next to the subject. They glide along the table with the camera move.
const laptop = [LAPTOP.x, DESK.y + 0.125, -2.95],
  close = { w: 0.47, v: 0.37, d: 1.6, h: 0.23, yaw: 0 };
const leftRoom = { plant: -0.29, phone: -0.3, specs: -0.3 },
  rightRoom = { lamp: 0.31, plant: -0.2, phone: -0.2, specs: -0.2 };
const SHOTS = [
  {
    t: [0.0, DESK.y + 0.235, -2.85],
    w: 1.34,
    v: 0.8,
    d: 1.75,
    h: 0.46,
    A: 0.0034,
    haze: 0,
    tall: { w: 1.34, v: 0.68 },
  },
  {
    t: laptop,
    at: [0.335, 0.55],
    w: 0.84,
    v: 0.44,
    d: 1.0,
    h: 0.25,
    yaw: 0.14,
    A: 0.005,
    words: 'right',
    slide: rightRoom,
    tall: close,
  },
  // the laptop and the phone together; the phone stands nearer to us, so both can be read
  {
    t: [-0.17, DESK.y + 0.12, -2.93],
    at: [0.52, 0.54],
    w: 1.05,
    v: 0.42,
    d: 1.0,
    h: 0.24,
    yaw: 0,
    A: 0.0014,
    slide: { plant: -0.36, specs: -0.36, phone: 0.04, phoneZ: 0.24, lamp: 0.1 },
    tall: {
      t: [-0.06, DESK.y + 0.12, -2.93],
      w: 0.66,
      v: 0.44,
      d: 1.0,
      h: 0.23,
      near: { plant: -0.2, specs: -0.36, phone: 0.055, phoneZ: 0.27 },
    },
  },
  {
    t: laptop,
    at: [0.315, 0.55],
    w: 0.8,
    v: 0.42,
    d: 1.0,
    h: 0.25,
    yaw: 0.05,
    A: 0.005,
    words: 'right',
    slide: rightRoom,
    tall: close,
  },
  {
    t: laptop,
    at: [0.685, 0.53],
    w: 0.78,
    v: 0.41,
    d: 1.0,
    h: 0.24,
    yaw: -0.02,
    A: 0.005,
    slide: leftRoom,
    tall: close,
  },
  // someone 5.5 ft tall standing a step back from the table: eyes 1.56 m above the floor, 0.83 m above the table top
  {
    t: [0.0, DESK.y + 0.08, -2.9],
    w: 2.04,
    v: 1.1,
    d: 1.56,
    h: 0,
    pitch: 0.5,
    A: 0.0012,
    haze: 0.2,
    tall: { t: [0.0, DESK.y + 0.11, -2.9], w: 2.0, v: 1.42 },
  },
];
const HOME = { plant: PLANT.x, phone: PHONE.x, phoneZ: PHONE.z, specs: SPECS.x, lamp: LAMP.x };
// the wide office view the page opens on
const OPENING = {
  t: [0.0, DESK.y + 0.2, -2.72],
  w: 2.3,
  v: 1.5,
  d: 2.6,
  h: 0.56,
  A: 0.003,
  haze: 0,
};
const MODES = ['code', 'about', 'experience', 'project', 'home', 'terminal'];
// upright screens: the desk sits in the upper part of the picture and the words scroll up over the lower part (same query as in style.css)
const stacked = matchMedia('(orientation: portrait) and (max-width: 1366px), (max-width: 599px)');
// Where the words have faded out on upright screens, as a share of the height: just below the desk, so they never cross it.
const CUT_LINE = 0.5;
const dissolve = () => {
  if (!stacked.matches) return;
  for (const e of document.querySelectorAll('.copy'))
    e.style.setProperty(
      '--cut',
      Math.round(innerHeight * CUT_LINE - e.getBoundingClientRect().top) + 'px',
    );
};

/* ---------------------------------------------------------------- helpers */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (a, b, x) => {
  x = clamp((x - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const flip = (p) => [p[0], 2 * DESK.y - p[1], p[2]]; // mirror a point in the desk top
const rotY = (v, a) => [
  v[0] * Math.cos(a) + v[2] * Math.sin(a),
  v[1],
  -v[0] * Math.sin(a) + v[2] * Math.cos(a),
];
const mix = (a, b, t) => {
  const o = {};
  for (const k in a)
    o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t);
  return o;
};

/* ---------------------------------------------------------------- renderer */
/** Starts drawing the desk on `canvas`. `onReady` runs once the first frames are on screen. */
export function createScene(canvas, onReady) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('WebGL 2 is not available');
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const U = {};
  for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const { name } = gl.getActiveUniform(prog, i);
    U[name] = gl.getUniformLocation(prog, name);
  }
  gl.uniform1i(U.uT, 0);
  gl.uniform1i(U.uT2, 1);
  gl.uniform1i(U.uT3, 2);
  gl.bindVertexArray(gl.createVertexArray());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');

  /* textures */
  const makeTex = (src, wrap) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(4),
      );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_WRAP_S,
      wrap === 'mirror' ? gl.MIRRORED_REPEAT : wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE,
    );
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_WRAP_T,
      wrap === 'tile' ? gl.REPEAT : wrap === true ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE,
    );
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  let dead = false,
    ready = false;
  const tex = {},
    blank = makeTex(null);
  const load = (name, wrap) =>
    new Promise((res, rej) => {
      const i = new Image();
      i.onload = async () => {
        try {
          await i.decode();
        } catch {
          /* already decoded */
        }
        if (!dead) tex[name] = makeTex(i, wrap);
        res();
      };
      i.onerror = () => rej(new Error('Could not load ' + name));
      i.src = image(name);
    });
  const live = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const t = makeTex(c);
    return {
      c,
      t,
      ctx: c.getContext('2d'),
      push() {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
      },
    };
  };
  const screen = live(1280, 830),
    phone = live(540, 1182);
  /* size */
  let W = 1,
    H = 1,
    dpr = 1,
    quality = 1,
    slow = 0;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.75) * quality;
    W = canvas.clientWidth || innerWidth;
    H = canvas.clientHeight || innerHeight;
    const w = Math.round(W * dpr),
      h = Math.round(H * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };
  addEventListener('resize', resize);
  resize();
  addEventListener('scroll', dissolve, { passive: true });
  addEventListener('resize', dissolve);
  dissolve();

  // Turn a framing into a lens. At desk height the lens is shifted, not tilted, so verticals stay straight like an
  // architectural photo; only the last chapter really looks down.
  const frame = (s) => {
    // room for the subject: the part of the screen the words leave free
    const phone = stacked.matches;
    if (phone && s.tall) s = { ...s, ...s.tall };
    const x0 = phone || s.words === 'right' ? 12 : W * 0.4,
      x1 = !phone && s.words === 'right' ? W * 0.6 : W - (phone ? 12 : 24),
      y0 = phone ? 76 : 88,
      y1 = phone ? H * (CUT_LINE - 0.04) : H - 24;
    const free = s.at && !phone,
      f = free
        ? Math.min((W * s.d) / s.w, (H * s.d) / s.v)
        : Math.min(((x1 - x0) * s.d) / s.w, ((y1 - y0) * s.d) / s.v);
    return {
      t: s.t,
      d: s.d,
      f,
      vy: s.h ? s.t[1] - DESK.y - s.h : 0,
      yaw: s.yaw || 0,
      pitch: s.pitch || 0,
      ax: free ? s.at[0] : (x0 + x1) / 2 / W,
      ay: free ? s.at[1] : (y0 + y1) / 2 / H,
      A: s.A,
      haze: phone ? 0 : (s.haze ?? 0.5),
      ...Object.fromEntries(
        Object.keys(HOME).map((k) => ['x_' + k, HOME[k] + ((phone ? s.near : s.slide)?.[k] || 0)]),
      ),
    };
  };
  const lens = (q) => {
    const c = Math.cos(q.yaw),
      s = Math.sin(q.yaw),
      cp = Math.cos(q.pitch),
      sp = Math.sin(q.pitch);
    const right = [c, 0, s],
      up = [s * sp, cp, -c * sp],
      fwd = [s * cp, -sp, -c * cp];
    return {
      ...q,
      right,
      up,
      pos: add(add(q.t, up, -q.vy), fwd, -q.d),
      px: q.ax,
      py: q.ay + (q.vy * q.f) / q.d / H,
      focus: q.d,
    };
  };

  /* drawing */
  let cam;
  const v3 = (n, v) => gl.uniform3f(U[n], v[0], v[1], v[2]),
    v4 = (n, v) => gl.uniform4f(U[n], v[0], v[1], v[2], v[3]),
    f1 = (n, v) => gl.uniform1f(U[n], v);
  const bind = (u, t) => {
    gl.activeTexture(gl.TEXTURE0 + u);
    gl.bindTexture(gl.TEXTURE_2D, t || blank);
  };
  const CUT = 0,
    CITY = 1,
    ROOM = 2,
    WOOD = 3,
    SHADE = 4,
    GLOW = 5,
    DISPLAY = 6,
    INKED = 7;
  const quad = (mode, O, A, B, o = {}) => {
    // origin, right edge, down edge
    gl.uniform1i(U.uMode, mode);
    v3('uO', O);
    v3('uU', A);
    v3('uV', B);
    v4('uRect', o.rect || [0, 0, 1, 1]);
    f1('uPad', o.pad || 0);
    f1('uClip', o.clip ? 1 : 0);
    f1('uMix', o.mix ?? 0);
    f1('uAlpha', o.alpha ?? 1);
    f1('uXBlur', (o.blur || 0) * dpr);
    v4('uP', o.p || [0, 1, 0, 0]);
    v4('uCover', o.cover || [0, 0, 1, 1]);
    v3('uTint', o.tint || [1, 1, 1]);
    bind(0, o.t);
    bind(1, o.t2);
    bind(2, o.t3);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const BLACK = [0, 0, 0];
  const shadow = (x, z, hw, hd, soft, alpha, { yaw = 0, round = 0, fade = 0 } = {}) => {
    // lies on the desk
    const w = (hw + soft) * 2,
      d = (hd + soft) * 2,
      u = rotY([w, 0, 0], yaw),
      v = rotY([0, 0, d], yaw);
    quad(SHADE, add(add([x, DESK.y + 0.0004, z], u, -0.5), v, -0.5), u, v, {
      p: [hw, hd, Math.min(hw, hd) * round, soft],
      cover: [fade, 0, w, d],
      alpha,
      tint: BLACK,
    });
  };
  const solid = (O, A, B, tint) => quad(SHADE, O, A, B, { p: [9, 9, 0, 0.002], tint });
  const standing = (t, x, y, z, w, h, o) =>
    quad(CUT, add([x, y + h, z], cam.right, -w / 2), mul(cam.right, w), [0, -h, 0], {
      t,
      pad: 0.05,
      clip: 1,
      ...o,
    });
  const mirrored = (t, x, z, w, h, o) =>
    quad(CUT, add([x, DESK.y - h, z], cam.right, -w / 2), mul(cam.right, w), [0, h, 0], {
      t,
      pad: 0.05,
      clip: 1,
      blur: 5,
      ...o,
      p: [o.p[0], o.p[1], o.p[2], -1],
    });

  let glass = null; // the laptop display in the room: corner, right edge, down edge
  const drawLaptop = (open, day) => {
    const { x, z, w, d } = LAPTOP,
      top = DESK.y + 0.0185,
      lipH = (w * 22) / 580,
      right = [w, 0, 0];
    const at = (a, b, c) => [x + a, b, z + c];
    const a = lerp(0.02, Math.PI / 2 + 0.13, open),
      up = [0, Math.sin(a), Math.cos(a)],
      hinge = at(-w / 2, top, 0.002),
      tip = add(hinge, up, LID_H);
    const down = mul(up, -LID_H),
      metal = { pad: 0.03, clip: 1, p: [0.12, 0.9, 0, 0], tint: [0.98, 0.985, 1] },
      night = 1 - day;
    if (open > 0.6) {
      // reflection in the varnish
      const md = [down[0], -down[1], down[2]];
      quad(CUT, flip(tip), right, md, {
        t: tex['lid-front'],
        pad: 0.04,
        clip: 1,
        blur: 6,
        alpha: 0.16,
        p: [0, 0.9, 0, -1],
      });
      quad(
        DISPLAY,
        add(add(flip(tip), right, 0.018), md, 0.03),
        mul(right, 0.964),
        mul(md, 0.905),
        { t: screen.t, mix: 1, alpha: 0.1, clip: 1, pad: 0.05, blur: 8, p: [0, 0, 0, -1] },
      );
    }
    shadow(x, z + d / 2 + 0.004, w * 0.5, d * 0.5, 0.012, 0.75, { round: 0.12 });
    shadow(x, z + d / 2 + 0.02, w * 0.5, d * 0.52, 0.05, 0.42, { round: 0.2 });
    const lid = () => {
      const front =
        -Math.cos(a) * (cam.pos[1] - hinge[1]) + Math.sin(a) * (cam.pos[2] - hinge[2]) > 0;
      if (!front)
        return quad(CUT, tip, right, down, {
          ...metal,
          t: tex['lid-back'],
          rect: [1, 0, -1, 1],
          pad: 0,
        });
      quad(CUT, tip, right, down, { ...metal, t: tex['lid-front'] });
      glass = [add(add(tip, right, 0.0182), down, 0.0318), mul(right, 0.9633), mul(down, 0.9037)];
      quad(
        DISPLAY,
        add(add(tip, right, 0.0182), down, 0.0318),
        mul(right, 0.9633),
        mul(down, 0.9037),
        { t: screen.t, mix: smooth(0.62, 1, open), clip: 1, pad: 0.03 },
      );
    };
    if (open >= 0.5) lid();
    quad(CUT, at(-w / 2, top, 0), right, [0, 0, d], { ...metal, t: tex.deck });
    if (open > 0.7) {
      // shade where the lid meets the deck, and the display's light on the keys
      const g = smooth(0.7, 1, open);
      quad(SHADE, at(-w * 0.48, top + 0.0006, -0.002), [w * 0.96, 0, 0], [0, 0, 0.05], {
        p: [1, 1, 0, 0.01],
        cover: [1.6, 0, 0.5, 0.5],
        alpha: 0.5 * g,
        tint: BLACK,
      });
      quad(GLOW, at(-w * 0.5, top + 0.0008, -0.05), right, [0, 0, 0.26], {
        p: [1.4, 0, 0, 0],
        tint: [0.55, 0.68, 1],
        alpha: 0.13 * g * night,
      });
    }
    quad(CUT, at(-w / 2, top + 0.0004, d), right, [0, -lipH, 0], {
      ...metal,
      t: tex.lip,
      p: [0.12, 0.55, 0, 0],
    });
    if (open < 0.5) lid();
    if (night > 0.01)
      quad(GLOW, add(tip, [-0.17, 0.12, 0.01]), [w + 0.34, 0, 0], [0, -0.5, 0], {
        p: [2, 0, 0, 0],
        tint: [0.42, 0.56, 1],
        alpha: 0.05 * night * open,
      });
  };

  // Small things on the desk. The photo leans back as the lens looks down, so it keeps facing us. glint: how much lamplight it catches after dark.
  const small = (t, x, z, w, h, squash, sink, rect, feet, glint, day) => {
    const p = cam.pitch,
      top = smooth(0.05, 0.72, p),
      hh = h * lerp(squash, 1, top),
      up = [0, Math.cos(p), -Math.sin(p)],
      o = { t, rect, pad: 0, p: [0, glint, 0, 0] };
    for (const [fx, fz, hw, hd] of feet) {
      const k = z + fz * lerp(1, 0.6, top);
      shadow(x + fx, k, hw, hd, 0.005, 0.55, { round: 1 });
      shadow(x + fx, k, hw * 1.1, hd * 1.3, 0.018, 0.34, { round: 1 });
    }
    quad(CUT, [x - w / 2, DESK.y + 0.0006, z - 0.002], [w, 0, 0], [0, 0, hh * 0.85], {
      ...o,
      p: [0, 1, 1, 0],
      tint: BLACK,
      blur: 3,
      rect: [rect[0], rect[1] + rect[3], rect[2], -rect[3]],
      alpha: lerp(0.12, 0.3, day) * (1 - top * 0.5),
    }); // the window is behind it
    quad(CUT, add([x - w / 2, DESK.y + 0.0012 - sink, z], up, hh), [w, 0, 0], mul(up, -hh), o);
  };
  const drawSmall = (day) => {
    const s = SPECS;
    if (tex.specs)
      small(tex.specs, s.x, s.z, s.w, s.h, 0.86, s.sink, [0, 0, 1, 1], s.feet, 3.6, day);
  };

  const drawNotebook = (day) => {
    const n = NOTE,
      u = rotY([n.w, 0, 0], n.yaw),
      v = rotY([0, 0, n.d], n.yaw),
      o = add(add([n.x, DESK.y + 0.012, n.z], u, -0.5), v, -0.5),
      front = add(o, v),
      k = lerp(0.01, 0.04, day);
    shadow(n.x, n.z + 0.004, n.w * 0.49, n.d * 0.49, 0.01, 0.75, { yaw: n.yaw, round: 0.05 });
    shadow(n.x - 0.012 * (1 - day), n.z + 0.016, n.w * 0.5, n.d * 0.5, 0.035, 0.45, {
      yaw: n.yaw,
      round: 0.1,
    });
    solid(add(front, [0, -0.004, 0]), u, [0, -0.0078, 0], [k, k, k * 1.1]);
    quad(CUT, add(front, [0, 0.0002, 0]), u, [0, -0.0046, 0], {
      t: tex.notebook,
      rect: [0.03, 0.955, 0.94, 0.03],
      p: [0, 0.5, 0, 0],
      tint: [0.8, 0.78, 0.74],
    });
    quad(INKED, o, u, v, {
      t: tex.notebook,
      t2: tex['ink-flat'],
      mix: st.ink,
      clip: 1,
      pad: 0.02,
      p: [0, 1.0, 0, 0],
      tint: [0.97, 0.965, 0.95],
    });
  };

  /* the stand is matte black aluminium: each part is a few thin slices, so it turns and foreshortens like the real thing */
  const part = (w, h, r, stops, extra) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d'),
      g = x.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, l]) => g.addColorStop(o, `rgb(${l},${l},${l + 2})`));
    x.beginPath();
    x.roundRect(1, 1, w - 2, h - 2, r);
    x.clip();
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    extra?.(x, w, h);
    return makeTex(c);
  };
  const sheen = (x, w, h) => {
    // the phone's dark reflection in the plate, and a thin bright chamfer
    const g = x.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, w * 0.42);
    g.addColorStop(0, 'rgba(8,8,10,.75)');
    g.addColorStop(0.6, 'rgba(8,8,10,.4)');
    g.addColorStop(1, 'rgba(8,8,10,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(190,192,198,.55)';
    x.lineWidth = 3;
    x.beginPath();
    x.roundRect(2.5, 2.5, w - 5, h - 5, 62);
    x.stroke();
  };
  const rounded = (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0,0,0,.5)');
    g.addColorStop(0.14, 'rgba(0,0,0,.06)');
    g.addColorStop(0.3, 'rgba(255,255,255,.07)');
    g.addColorStop(0.8, 'rgba(0,0,0,.08)');
    g.addColorStop(1, 'rgba(0,0,0,.5)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  }; // edges fall away from the light
  const metal = {
    plate: part(
      512,
      560,
      64,
      [
        [0, 104],
        [0.5, 74],
        [1, 60],
      ],
      sheen,
    ),
    side: part(512, 560, 64, [
      [0, 30],
      [1, 34],
    ]),
    arm: part(
      256,
      420,
      2,
      [
        [0, 16],
        [0.6, 18],
        [0.74, 34],
        [0.84, 52],
        [0.91, 112],
        [0.95, 70],
        [1, 26],
      ],
      rounded,
    ),
    lip: part(
      160,
      160,
      30,
      [
        [0, 150],
        [0.05, 104],
        [0.12, 84],
        [0.46, 72],
        [0.56, 44],
        [0.9, 26],
        [1, 40],
      ],
      rounded,
    ),
    core: part(160, 160, 30, [
      [0, 62],
      [0.1, 34],
      [1, 18],
    ]),
  };
  const drawPhoneProp = (day) => {
    const p = PHONE,
      cl = Math.cos(p.lean),
      sl = Math.sin(p.lean),
      up = [0, cl, -sl],
      n = [0, sl, cl],
      foot = [p.x, DESK.y + p.lift, p.z + 0.012];
    const on = (u, v, k) => add(add(add(foot, [u, 0, 0]), up, v), n, k),
      slab = { pad: 0.04, clip: 1 },
      dark = { ...slab, p: [0.2, 1.1, 0, 0] };
    const bw = 0.088,
      bd = 0.098,
      bz = p.z - 0.012;
    shadow(p.x, bz, bw * 0.5, bd * 0.5, 0.007, 0.9, { round: 0.25 });
    shadow(p.x, bz + 0.012, bw * 0.53, bd * 0.53, 0.032, 0.6, { round: 0.4 });
    if (day > 0.01)
      shadow(p.x - 0.004, bz + 0.085, 0.038, 0.08, 0.035, 0.3 * day, { round: 0.4, fade: 0.9 }); // the window is behind it
    if (day < 0.99) shadow(p.x - 0.085, bz, 0.07, 0.03, 0.04, 0.42 * (1 - day), { round: 0.8 }); // the lamp is to its right
    const plate = (y) => [
      [p.x - bw / 2, DESK.y + y, bz - bd / 2],
      [bw, 0, 0],
      [0, 0, bd],
    ];
    for (let i = 0; i <= 8; i++)
      quad(CUT, ...plate(0.0006 + i * 0.0006), { ...dark, t: metal.side });
    quad(CUT, ...plate(0.0058), { ...dark, t: metal.plate });
    // arm: rises from the back of the plate to the middle of the phone
    for (let i = 0; i < 5; i++)
      quad(
        CUT,
        [p.x - 0.0225, DESK.y + 0.088, p.z - 0.03 + i * 0.0006],
        [0.045, 0, 0],
        [0, -0.083, -0.012],
        { ...dark, t: metal.arm, tint: i < 4 ? [0.5, 0.5, 0.5] : [1, 1, 1] },
      );
    const holder = (v0, v1, k0, k1, t) => {
      const m = Math.max(1, Math.round((k1 - k0) / 0.0007));
      for (let i = 0; i <= m; i++)
        for (const u of [-0.0215, 0.0215])
          quad(CUT, on(u - 0.0072, v1, lerp(k0, k1, i / m)), [0.0144, 0, 0], mul(up, v0 - v1), {
            ...dark,
            t: i === m && t ? t : metal.core,
          });
    };
    holder(-0.005, 0.004, -0.011, 0.001);
    for (let i = 0; i <= 9; i++)
      quad(CUT, on(-p.w / 2, p.h, -0.0078 + i * 0.00085), [p.w, 0, 0], mul(up, -p.h), {
        t: tex.phone,
        ...slab,
        p: [0.2, i < 9 ? 0.6 : 1.3, 0, 0],
        tint: i < 9 ? [0.62, 0.62, 0.63] : [1, 1, 1],
      });
    const r = [p.w, 0, 0],
      dn = mul(up, -p.h);
    quad(
      DISPLAY,
      add(add(on(-p.w / 2, p.h, 0.0001), r, 0.0675), dn, 0.0275),
      mul(r, 0.8645),
      mul(dn, 0.9405),
      { t: phone.t, mix: 1, clip: 1, pad: 0.02 },
    );
    holder(-0.005, 0.0, 0.001, 0.0075);
    holder(-0.005, 0.0092, 0.0075, 0.01, metal.lip);
  };

  /* seen from above, flat photos of tall things would give themselves away: the plant and the lamp are built up from slices */
  const profile = (pts, y) => {
    let i = 0;
    while (i < pts.length - 2 && y > pts[i + 1][0]) i++;
    const [a, b] = [pts[i], pts[i + 1]];
    return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0])));
  };
  const slice = (t, x, y, z, r, o) =>
    quad(CUT, [x - r, DESK.y + y, z - r], [2 * r, 0, 0], [0, 0, 2 * r], {
      t,
      pad: 0.03,
      clip: 1,
      ...o,
    });
  const LEAVES = [
    [0, 8, 0.3, 0],
    [1, 50, 0.33, 0.9],
    [2, 95, 0.27, 0.5],
    [0, 140, 0.32, 0.7],
    [1, 188, 0.28, 1],
    [2, 232, 0.31, 0.6],
    [0, 275, 0.27, 0.95],
    [1, 322, 0.31, 0.55],
    [1, 30, 0.3, 1.1],
    [2, 72, 0.3, 1.15],
    [0, 115, 0.27, 1.05],
    [2, 160, 0.26, 1.2],
    [1, 350, 0.28, 1.0],
    [2, 20, 0.22, 0.2],
    [0, 120, 0.24, 0.25],
    [1, 250, 0.25, 0.3],
  ];
  const drawTall = (alpha, day) => {
    const on = 1 - day,
      P = PLANT,
      s = P.h / 0.5;
    for (let i = 0; i <= 34; i++) {
      const y = (i / 34) * 0.152,
        k = 0.62 + (0.34 * y) / 0.152;
      slice(
        tex.clay,
        P.x,
        y * s,
        P.z,
        profile(
          [
            [0, 0.054],
            [0.018, 0.0675],
            [0.152, 0.0716],
          ],
          y,
        ) * s,
        { alpha, p: [0, 1.2 * k, 0, 0], tint: [k, k, k] },
      );
    }
    slice(tex.clay, P.x, 0.1522 * s, P.z, 0.0655 * s, {
      alpha,
      p: [0, 0.6, 0, 0],
      tint: [0.6, 0.58, 0.55],
    });
    slice(tex.soil, P.x, 0.1523 * s, P.z + 0.002, 0.063 * s, { alpha, p: [0, 0.9, 0, 0] });
    LEAVES.map(([k, a, len, out]) => ({
      k,
      a: (a * Math.PI) / 180,
      len: len * s,
      tilt: 0.1 + out * 0.34,
    }))
      .sort((a, b) => b.tilt - a.tilt)
      .forEach((l) => {
        const dir = [Math.cos(l.a), 0, Math.sin(l.a)],
          side = [-dir[2], 0, dir[0]],
          w = l.len * 0.31,
          base = add([P.x, DESK.y + 0.15 * s, P.z], dir, 0.012 + l.tilt * 0.05);
        const along = add(mul(dir, Math.sin(l.tilt)), [0, 1, 0], Math.cos(l.tilt)),
          wide = add(mul(side, 0.94), dir, 0.3),
          tip = add(add(base, along, l.len), wide, -w / 2);
        quad(CUT, tip, mul(wide, w), mul(along, -l.len), {
          t: tex.leaves,
          rect: [l.k / 3, 0, 1 / 3, 1],
          alpha,
          p: [0, 1.5, 0, 0],
          tint: [1.02, 1.02, 1],
        });
      });
    const L = LAMP,
      q = L.h / 0.624;
    // the shade is a real drum: the linen of the photo wrapped around it in narrow strips
    const shade = (side) => {
      const n = 36,
        R = 0.179 * q;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / n) * Math.PI,
          b = a + Math.PI / n + 0.004,
          sa = Math.sin(a),
          sb = Math.sin(b),
          z = side * R,
          k = side > 0 ? 1 : lerp(1.12, 0.8 + 0.1 * Math.cos(a), day);
        quad(
          CUT,
          [L.x + sa * R, DESK.y + 0.604 * q, L.z + Math.cos(a) * z],
          [(sb - sa) * R, 0, (Math.cos(b) - Math.cos(a)) * z],
          [0, -0.258 * q, 0],
          {
            t: tex['lamp-off'],
            t2: tex['lamp-on'],
            mix: on,
            alpha,
            rect: [0.5 + sa * 0.41, 0.045, (sb - sa) * 0.41, 0.39],
            p: [0, 1, 1, 0],
            tint: [k, k * 0.99, k * 0.97],
          },
        );
      }
    };
    const body = [
      [0, 0.062],
      [0.013, 0.077],
      [0.048, 0.106],
      [0.08, 0.106],
      [0.165, 0.1025],
      [0.222, 0.095],
      [0.249, 0.061],
      [0.256, 0.052],
      [0.299, 0.044],
    ];
    for (let i = 0; i <= 60; i++) {
      const y = (i / 60) * 0.299;
      slice(tex.clay, L.x, y * q, L.z, profile(body, y) * q, {
        alpha,
        p: [0, 1, 0, 0],
        tint: [0.95, 0.94, 0.91].map((c) => c * (0.62 + (0.3 * i) / 60)),
      });
    }
    slice(tex.clay, L.x, 0.31 * q, L.z, 0.04 * q, {
      alpha,
      p: [0, 0.9, 0, 0],
      tint: [0.6, 0.46, 0.24],
    });
    for (let i = 0; i <= 10; i++)
      slice(tex.clay, L.x, (0.31 + i * 0.008) * q, L.z, 0.011 * q, {
        alpha,
        p: [0, 0.9, 0, 0],
        tint: [0.56, 0.43, 0.22],
      });
    shade(-1); // far side of the shade, seen from inside
    slice(tex.clay, L.x, 0.41 * q, L.z, 0.03 * q, {
      alpha,
      p: [0, 1, on, 0],
      tint: [lerp(1.16, 0.95, day), lerp(1.08, 0.95, day), lerp(0.86, 0.94, day)],
    }); // bulb
    if (on > 0.01)
      quad(GLOW, [L.x - 0.17, DESK.y + 0.42 * q, L.z - 0.17], [0.34, 0, 0], [0, 0, 0.34], {
        p: [1.3, 0, 0, 0],
        tint: [1, 0.74, 0.42],
        alpha: 0.85 * on * alpha,
      });
    shade(1);
    for (let i = 0; i < 3; i++) {
      const d = rotY([0.178 * q, 0, 0], i * 2.094 + 0.3),
        e = rotY([0, 0, 0.004], i * 2.094 + 0.3);
      quad(CUT, add([L.x, DESK.y + 0.603 * q, L.z], e, -0.5), d, e, {
        t: tex.clay,
        rect: [0.4, 0.4, 0.2, 0.2],
        alpha,
        p: [0, 0.8, 0, 0],
        tint: [0.55, 0.43, 0.23],
      });
    }
    for (let i = 0; i <= 8; i++)
      slice(tex.clay, L.x, (0.603 + i * 0.0026) * q, L.z, 0.012 * q, {
        alpha,
        p: [0, 0.9, 0, 0],
        tint: i < 8 ? [0.5, 0.38, 0.19] : [0.8, 0.64, 0.36],
      });
    if (on > 0.01)
      quad(GLOW, [L.x - 0.5, DESK.y + 0.63 * q, L.z - 0.5], [1, 0, 0], [0, 0, 1], {
        p: [2.2, 0, 0, 0],
        tint: [1, 0.66, 0.34],
        alpha: 0.3 * on * alpha,
      });
  };

  const drawRoom = (t, day) => {
    const above = smooth(0.33, 0.39, cam.pitch),
      near = 1 - smooth(0.08, 0.32, cam.pitch);
    const plane = (z) => {
      const s = z / PHOTO.f;
      return [
        [-PHOTO.cx * s, PHOTO.cy * s, -z],
        [PHOTO.w * s, 0, 0],
        [0, -PHOTO.h * s, 0],
      ];
    };
    const on = 1 - day,
      D = DESK,
      lw = (LAMP.h * 920) / 1520;
    quad(CITY, ...plane(9), { t: tex['city-day'], t2: tex['city-night'], pad: 0.9 });
    if (on > 0.01)
      standing(tex['lamp-on'], LAMP.x + 0.06, DESK.y - 0.02, -6.4, lw * 1.05, LAMP.h * 1.05, {
        p: [0, 1, 1, 0],
        alpha: 0.1 * on,
        blur: 3,
      }); // ghost in the glass
    quad(ROOM, ...plane(PHOTO.wall), { t: tex.room, pad: 0.9, p: [cam.haze, 1, 0, 0] });

    {
      // the carpet, and the shade under the desk; on upright screens the words are read here, so it is kept light and even
      const open = stacked.matches,
        c = open ? 1.3 : 0.96;
      quad(CUT, [-6, FLOOR, -PHOTO.wall], [12, 0, 0], [0, 0, 6], {
        t: tex.carpet,
        rect: [0, 0, 10, 5],
        blur: open ? 1.6 : 0,
        p: [0, 0.8, 0, 0],
        tint: [c, c * 1.005, c * 1.005],
      });
      for (const [o, a] of [
        [0.1, 0.42],
        [0.34, 0.34],
      ])
        quad(
          SHADE,
          [D.x0 - o * 2, FLOOR + 0.002, D.back - o * 1.6],
          [D.x1 - D.x0 + o * 4, 0, 0],
          [0, 0, D.front - D.back + o * 4],
          {
            p: [(D.x1 - D.x0) / 2 + o, (D.front - D.back) / 2 + o, 0.05, o],
            cover: [0, 0, D.x1 - D.x0 + o * 4, D.front - D.back + o * 4],
            alpha: open ? a * 0.2 : a,
            tint: BLACK,
          },
        );
    }

    // upright screens, looking across: carry the carpet on below the table, so the words never land on the dark foot of the window
    if (stacked.matches)
      quad(CUT, [-6, D.y - 0.02, D.back], [12, 0, 0], [0, -2.4, 0], {
        t: tex.carpet,
        rect: [0, 0, 14, 2.8],
        blur: 2,
        p: [0, 0.8, 0, 0],
        tint: [1.3, 1.31, 1.31],
        alpha: 1 - smooth(0.12, 0.4, cam.pitch),
      });

    // desk: legs, rail, top, front edge
    const ink = [lerp(0.012, 0.05, day), lerp(0.012, 0.05, day), lerp(0.016, 0.055, day)];
    for (const [x, z, w] of [
      [-0.8, D.back + 0.03, 0.05],
      [0.75, D.back + 0.03, 0.05],
      [-0.853, D.front - 0.01, 0.066],
      [0.775, D.front - 0.01, 0.066],
    ].slice(stacked.matches ? 2 : 0))
      solid([x, D.y - D.t, z], [w, 0, 0], [0, -0.75, 0], ink);
    if (!stacked.matches)
      solid([D.x0 + 0.03, D.y - D.t, D.front - 0.05], [1.64, 0, 0], [0, -0.03, 0], ink);
    const dw = D.x1 - D.x0,
      dd = D.front - D.back,
      m = 0.03,
      ku = 1 / 1.49,
      kv = 1 / 0.64,
      u0 = 0.1,
      v0 = 0.12;
    quad(WOOD, [D.x0 - m, D.y, D.back - m], [dw + 2 * m, 0, 0], [0, 0, dd + 2 * m], {
      t: tex.wood,
      t2: tex.room,
      t3: tex['city-day'],
      rect: [u0 - m * ku, v0 - m * kv, (dw + 2 * m) * ku, (dd + 2 * m) * kv],
      cover: [u0, v0, u0 + dw * ku, v0 + dd * kv],
    });
    quad(CUT, [D.x0, D.y, D.front], [dw, 0, 0], [0, -D.t, 0], {
      t: tex['wood-edge'],
      clip: 1,
      p: [0, 0.7, 0, 0],
      tint: [0.92, 0.84, 0.76],
    });

    // plant and lamp: shadows, reflections, then the photos
    const pw = (PLANT.h * 900) / 1860,
      flat = 1 - smooth(0.75, 1, above),
      /* the photo stays solid until the built-up version covers it */ pot = (pw * 535) / 900,
      base = (lw * 250) / 460;
    shadow(PLANT.x, PLANT.z + 0.03, pot * 0.42, pot * 0.4, 0.014, 0.8, { round: 1 });
    shadow(PLANT.x, PLANT.z + 0.05, pot * 0.55, pot * 0.6, 0.06, 0.5, { round: 1 });
    if (day > 0.01)
      shadow(PLANT.x + 0.015, PLANT.z + 0.22, pot * 0.5, 0.2, 0.07, 0.34 * day, {
        round: 0.4,
        fade: 0.9,
      });
    if (on > 0.01)
      shadow(PLANT.x - 0.12, PLANT.z + 0.04, 0.16, 0.07, 0.07, 0.5 * on, { yaw: 0.12, round: 1 });
    if (day > 0.01)
      shadow(LAMP.x + 0.015, LAMP.z + 0.2, base * 0.5, 0.17, 0.06, 0.34 * day, {
        round: 0.4,
        fade: 0.9,
      });
    shadow(LAMP.x, LAMP.z + 0.012, base * 0.42, base * 0.4, 0.016, 0.85, { round: 1 });
    shadow(LAMP.x, LAMP.z + 0.03, base * 0.55, base * 0.52, 0.07, 0.5, { round: 1 });
    const plantO = { p: [0.75, 1.5, 0, 0], tint: [0.97, 0.97, 0.96] },
      lampO = { t2: tex['lamp-on'], mix: on, p: [0, 1, 1, 0], tint: [1, 0.99, 0.97] };
    if (flat > 0) {
      mirrored(tex.plant, PLANT.x, PLANT.z + 0.07, pw, PLANT.h, { ...plantO, alpha: 0.1 * flat });
      standing(tex.plant, PLANT.x, DESK.y - 0.003, PLANT.z + 0.05 * near, pw, PLANT.h, {
        ...plantO,
        alpha: flat,
      });
    }
    if (flat > 0) {
      mirrored(tex['lamp-off'], LAMP.x, LAMP.z + 0.07, lw, LAMP.h, {
        ...lampO,
        alpha: 0.13 * flat,
      });
      if (on > 0.01) {
        const r = 0.85;
        quad(
          GLOW,
          [LAMP.x - r, BULB[1] + r * 0.9, LAMP.z - 0.02],
          [2 * r, 0, 0],
          [0, -1.8 * r, 0],
          { p: [2.6, 0, 0, 0], tint: [1, 0.66, 0.34], alpha: 0.34 * on * flat },
        );
      }
    }
    drawPhoneProp(day);
    if (flat > 0)
      standing(tex['lamp-off'], LAMP.x, DESK.y - 0.002, LAMP.z + 0.07 * near, lw, LAMP.h, {
        ...lampO,
        alpha: flat,
      });
    drawNotebook(day);
    drawSmall(day);
    drawLaptop(prefs.reduced ? 1 : smooth(0.3, 0.92, st.intro), day);
    if (above > 0) drawTall(above, day);
  };

  /* tools: which icon is under the pointer, and the note above it */
  const tip = document.createElement('div');
  tip.className = 'tool-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<b></b><span></span>';
  document.body.append(tip);
  const touch = matchMedia('(hover: none)'),
    mouse = { x: -1, y: -1, on: false },
    tapped = { i: -1, at: -99 };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const toDisplay = (x, y) => {
    // a point on the page to a point on the laptop's 1280 x 830 screen
    if (!glass || !cam) return null;
    const [O, A, B] = glass,
      fwd = [
        cam.up[1] * cam.right[2] - cam.up[2] * cam.right[1],
        cam.up[2] * cam.right[0] - cam.up[0] * cam.right[2],
        cam.up[0] * cam.right[1] - cam.up[1] * cam.right[0],
      ];
    const dir = add(
        add(fwd, cam.right, (x - cam.px * W) / cam.f),
        cam.up,
        -(y - cam.py * H) / cam.f,
      ),
      n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
    const hit = add(add(cam.pos, dir, dot(add(O, cam.pos, -1), n) / dot(dir, n)), O, -1);
    return [(dot(hit, A) / dot(A, A)) * 1280, (dot(hit, B) / dot(B, B)) * 830];
  };
  const toPage = (u, v) => {
    const [O, A, B] = glass,
      p = add(add(add(O, A, u / 1280), B, v / 830), cam.pos, -1),
      fwd = [
        cam.up[1] * cam.right[2] - cam.up[2] * cam.right[1],
        cam.up[2] * cam.right[0] - cam.up[0] * cam.right[2],
        cam.up[0] * cam.right[1] - cam.up[1] * cam.right[0],
      ],
      z = dot(p, fwd);
    return [
      (dot(p, cam.right) * cam.f) / z + cam.px * W,
      cam.py * H - (dot(p, cam.up) * cam.f) / z,
    ];
  };
  const covered = (e) => !!e.target.closest?.(stacked.matches ? 'nav' : 'nav, .copy, a, button');
  const onMove = (e) => {
    if (e.pointerType !== 'touch') {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.on = !covered(e);
    }
  };
  const onLeave = () => {
    mouse.on = false;
  };
  const onTap = (e) => {
    if (MODES[st.chapter] !== 'home' || covered(e)) return;
    const p = toDisplay(e.clientX, e.clientY),
      i = p ? toolAt(...p) : -1;
    if (i >= 0) {
      tapped.i = i;
      tapped.at = performance.now() / 1000;
    }
  };
  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  addEventListener('click', onTap);
  const pickTool = (t, home, settled) => {
    if (!home || !settled || !glass || (st.intro < 1 && !prefs.reduced)) return -1; // not while the lid is still opening
    if (mouse.on) {
      const p = toDisplay(mouse.x, mouse.y);
      return p ? toolAt(...p) : -1;
    }
    if (t - tapped.at < 7) return tapped.i;
    const el = t - st.since - 1.8;
    return touch.matches && !prefs.reduced && el > 0 ? Math.floor(el / 3) % 12 : -1; // no pointer: the tools take turns until one is tapped
  };
  const placeTip = (i) => {
    tip.classList.toggle('is-on', i >= 0);
    document.documentElement.classList.toggle('on-tool', i >= 0 && mouse.on);
    if (i < 0) return;
    const [name, used] = toolInfo(i);
    if (tip.firstChild.textContent !== name) {
      tip.firstChild.textContent = name;
      tip.lastChild.textContent = used;
    }
    const [u, v] = toolTop(i),
      [x, y] = toPage(u, v),
      w = tip.offsetWidth,
      h = tip.offsetHeight,
      below = y - h - 14 < (stacked.matches ? 78 : 86),
      left = clamp(x - w / 2, 12, W - w - 12);
    tip.classList.toggle('is-below', below);
    tip.style.setProperty('--arrow', clamp(x - left, 20, w - 20) + 'px');
    tip.style.transform = `translate(${left}px, ${below ? toPage(u, v + 250)[1] + 12 : y - h - 12}px)`;
  };

  const paintDisplays = (t, chapter, moving, settled) => {
    st.chapter = chapter;
    const tool = pickTool(t, MODES[chapter] === 'home', settled);
    if (tool !== st.tool) {
      st.tool = tool;
      st.toolAt = t;
    }
    const mode = MODES[chapter],
      typed = mode === 'project' || mode === 'about',
      hover = mode === 'project' ? Math.max(0, work.hover) : mode === 'about' ? about.file : -1;
    if (hover !== st.hover || mode !== st.mode) st.typed = t;
    const busy =
      !prefs.reduced &&
      ((mode === 'home' && (t - st.toolAt < 1 || t - st.since < 1.6)) ||
        (mode === 'experience' && t - st.since < 3.4)) &&
      t - st.lastDraw > 1 / 45;
    const typing = !prefs.reduced && typed && t - (st.typed ?? t) < 12 && t - st.lastDraw > 1 / 30;
    if (
      mode !== st.mode ||
      hover !== st.hover ||
      typing ||
      busy ||
      tool !== st.shown ||
      (t - st.lastDraw > 1 / 24 && moving && mode !== 'home' && mode !== 'about')
    ) {
      if (mode !== st.mode) st.since = t;
      const since = prefs.reduced ? -99 : st.since;
      const x = screen.ctx,
        w = 1280,
        h = 830;
      x.save();
      x.clearRect(0, 0, w, h);
      x.beginPath();
      x.roundRect(0, 0, w, h, [20, 20, 0, 0]);
      x.clip();
      if (mode === 'home')
        drawTools(x, w, h, t, since, tool, prefs.reduced ? 9 : Math.min(0.1, t - st.lastDraw));
      else {
        x.fillStyle = '#050506';
        x.fillRect(0, 0, w, h);
        x.translate(0, 30);
        ({
          code: drawCode,
          about: drawAbout,
          experience: drawExperience,
          project: drawProject,
          terminal: drawTerminal,
        })[mode](x, w, 800, t, typed ? hover : since, prefs.reduced ? undefined : st.typed);
      }
      x.restore();
      x.fillStyle = '#060607';
      x.beginPath();
      x.roundRect(557, -10, 166, 40, 10);
      x.fill(); // camera notch
      screen.push();
      st.lastDraw = t;
      st.mode = mode;
      st.hover = hover;
      st.shown = tool;
    }
    if (st.lastPhone < 0 || (t - st.lastPhone > 1 / 20 && (chapter === 2 || chapter === 0))) {
      const x = phone.ctx;
      x.save();
      x.clearRect(0, 0, 540, 1182);
      x.beginPath();
      x.roundRect(0, 0, 540, 1182, 84);
      x.clip();
      drawPhonePage(x, 540, 1182, t, prefs.reduced);
      x.restore();
      phone.push();
      st.lastPhone = t;
    }
  };

  /* frame loop */
  const st = {
    intro: prefs.reduced ? 1 : 0,
    px: 0,
    py: 0,
    day: theme.mode === 'light' ? 1 : 0,
    cam: null,
    mode: '',
    since: 0,
    lastDraw: -1,
    lastPhone: -1,
    hover: -2,
    tool: -1,
    toolAt: -9,
    shown: -1,
    chapter: 0,
    frames: 0,
    ink: 0,
    w: 0,
    h: 0,
  };
  let raf = 0,
    last = 0;
  const render = (now) => {
    raf = requestAnimationFrame(render);
    if (!ready) return;
    const t = now / 1000,
      real = t - last || 0.016,
      dt = Math.min(0.05, real);
    last = t;
    if (st.frames > 60 && quality > 0.6 && real < 0.5) {
      slow = real > 0.034 ? slow + 1 : Math.max(0, slow - 2);
      if (slow > 60) {
        quality -= 0.2;
        slow = 0;
        resize();
      }
    } // ease off resolution on slow machines

    const stops = progress.stops;
    let i = 0;
    while (i < stops.length - 2 && progress.p > stops[i + 1]) i++;
    const raw = clamp((progress.p - stops[i]) / Math.max(stops[i + 1] - stops[i], 1e-4)),
      l = ease(clamp((raw - 0.12) / 0.76));
    const chapter = Math.min(l < 0.5 ? i : i + 1, MODES.length - 1),
      at = (k) => frame(SHOTS[Math.min(k, SHOTS.length - 1)]);
    if (!prefs.reduced)
      st.intro = st.frames > 2 ? Math.min(1, st.intro + Math.min(real, 0.25) / 3) : 0;
    const intro = ease(st.intro),
      leaving = i >= 4 ? l : 0;
    let c = mix(at(i), at(i + 1), l);
    if (intro < 1) c = mix(frame(OPENING), c, intro);
    st.cam =
      !st.cam || prefs.reduced || st.frames < 3 || st.w !== W || st.h !== H
        ? c
        : mix(st.cam, c, 1 - Math.exp(-dt * (intro < 1 ? 9 : 3.2)));
    st.w = W;
    st.h = H;
    if (!prefs.reduced) {
      st.px = damp(st.px, pointer.x, 3, dt);
      st.py = damp(st.py, pointer.y, 3, dt);
    }
    // the pointer moves the lens sideways while the subject stays put: real parallax
    cam = lens(st.cam);
    PLANT.x = cam.x_plant;
    PHONE.x = cam.x_phone;
    PHONE.z = cam.x_phoneZ;
    SPECS.x = cam.x_specs;
    LAMP.x = BULB[0] = cam.x_lamp;
    const sway = cam.focus * 0.035,
      k = (sway * cam.f) / cam.focus;
    cam.pos = add(add(cam.pos, cam.right, st.px * sway), cam.up, st.py * sway * 0.45);
    cam.px += (st.px * k) / W;
    cam.py -= (st.py * k * 0.45) / H;
    const target = theme.mode === 'light' ? 1 : 0;
    st.day =
      prefs.reduced || Math.abs(st.day - target) < 0.002 ? target : damp(st.day, target, 3, dt);

    paintDisplays(
      t,
      chapter,
      i < 5,
      st.w &&
        Math.abs(st.cam.d - c.d) +
          Math.abs(st.cam.ax - c.ax) +
          Math.abs(st.cam.x_plant - c.x_plant) <
          0.03 &&
        (l < 0.06 || l > 0.94),
    );
    gl.viewport(0, 0, canvas.width, canvas.height);
    v3('uCam', cam.pos);
    gl.uniform4f(
      U.uTurn,
      Math.cos(cam.yaw),
      Math.sin(cam.yaw),
      Math.cos(cam.pitch),
      Math.sin(cam.pitch),
    );
    gl.uniform2f(U.uPP, cam.px, cam.py);
    v4('uProj', [(2 * cam.f) / W, (2 * cam.f) / H, 0, 0]);
    f1('uDay', st.day);
    f1('uFocus', cam.focus);
    f1('uLens', ((cam.A * cam.f) / cam.focus) * dpr);
    f1('uMaxBlur', 26 * dpr);
    f1('uTime', prefs.reduced ? 0 : t % 7);
    v3('uBulb', BULB);

    st.ink = prefs.reduced
      ? 1
      : leaving > 0.75
        ? Math.min(1, st.ink + dt / 5.5)
        : leaving < 0.4
          ? 0
          : st.ink;
    drawRoom(t, st.day);
    placeTip(st.tool);
    if (++st.frames === 3) onReady();
  };

  const first = [
    'plant',
    'lamp-off',
    'lamp-on',
    'phone',
    'lid-front',
    'lid-back',
    'deck',
    'lip',
    'notebook',
    'wood-edge',
    'specs',
  ];
  const start = Promise.all([
    ...first.map((n) => load(n)),
    load('wood', true),
    load('room', 'mirror'),
    load('city-day', 'mirror'),
    load('city-night', 'mirror'),
  ]).then(() => {
    if (dead) return;
    ready = true;
    for (const n of ['leaves', 'soil', 'clay', 'ink-flat']) load(n).catch(() => {});
    load('carpet', 'tile').catch(() => {}); // only needed at the end
  });
  raf = requestAnimationFrame(render);
  return {
    start,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('scroll', dissolve);
      removeEventListener('resize', dissolve);
      removeEventListener('pointermove', onMove);
      removeEventListener('click', onTap);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      tip.remove();
    },
  };
}
