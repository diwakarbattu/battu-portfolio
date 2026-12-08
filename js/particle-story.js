/* Particle intro (desktop homepage, the first thing on the page, before the hero and nav).
   On load, particles gather into "Let's begin..." (with a scroll-mouse cue) in the middle of a dark screen. Scrolling sends
   it flying off and three short lines introducing Diwakar fly in from alternating sides
   (right, left, right) with particle trails, over Ashish's own helmet-cam footage of his
   Himalayan 450 on a jungle trail, scrubbed frame by frame by the scroll.
   The laptop is a MacBook Pro mockup photo (Pixabay, satishx, Pixabay Content License) with
   this site's content drawn into its screen as vectors, so the zoom into it stays sharp. Then the questions burst into the bike photo (as supplied, widened with grass to
   fill the screen), and that bursts into a laptop showing a miniature of this site. The laptop is drawn as vector shapes, so the zoom into its screen stays sharp
   all the way to the full-screen name, and the nav lands where the real nav fades in.
   Whenever a stage settles, the particles give way to the sharp version.
   Scroll position is eased towards with a per-frame lerp (same feel as the Tarot Mohini
   intro), and all particle motion runs on the GPU, so each frame only sets a few uniforms. */
(function () {
  const section = document.getElementById("pstory");
  if (!section || section.dataset.ready) return;
  section.dataset.ready = "1";
  const root = document.documentElement;
  const sticky = section.querySelector(".pstory-sticky");
  const rideEl = section.querySelector(".pstory-ride");
  const rideVideo = rideEl.querySelector("video");
  const glCanvas = section.querySelector(".pstory-canvas");
  const vecCanvas = section.querySelector(".pstory-vector");
  const bikeEl = section.querySelector(".pstory-bike");
  const cueEl = section.querySelector(".pstory-cue");
  const BIKE_URL = "/images/particles/bike-wide.webp?v=10"; // 2D illustration of the motorcycle on a designed misty-hills scene (tools/particles/make_bike_scene.py)
  // Ashish's helmet-cam footage on his Himalayan 450 (14s, 15fps, keyframe every second), scrubbed by the scroll
  const RIDE_URL = "/images/particles/ashish-ride.mp4?v=1",
    RIDE_POSTER = "/images/particles/ashish-ride-poster.webp?v=1";
  const BIKE_SMALL_URL = "/images/particles/bike-wide-sm.webp?v=10"; // small copy the particles take their colours from
  // MacBook Pro mockup (transparent screen at MAC_SCREEN, in image pixels)
  const MAC_URL = "/images/particles/macbook-pro.webp?v=1",
    MAC_SCREEN = [165, 99, 950, 594],
    MAC_BODY = [19, 51, 1242, 726];

  // Introduction lines (from the About page); the highlighted word is drawn in orange
  const QUESTIONS = [
    { text: "Let's meet Diwakar.", hl: "diwakar" },
    { text: "I love motorcycles.", hl: "motorcycles" },
    { text: "Food. Photography.", hl: "photography" },
    { text: "12+ years in design.", hl: "12" },
  ];
  const NQ = QUESTIONS.length;
  // On the laptop screen, selected by the visitor's "You" cursor; the second part is orange
  const NAME_A = "Let's simplify",
    NAME_B = "complex business problems.";

  // Site palette
  const C = { paper: "#eee9dd", orange: "#ff5b18", blue: "#1937ff" };
  const PAPER = [0.933, 0.914, 0.867],
    ORANGE = [1, 0.357, 0.094],
    BLUE = [0.098, 0.216, 1];

  // Keyframes (stages): 0 "Let's begin...", 1-3 intro lines over the ride footage, 4 bike, 5 the last line on
  // plain dark, 6 laptop. STAGE_LINE maps a stage to its intro line (-1 = not a line). [start,end] of the move into each.
  const KF = [
    [0.02, 0.075],
    [0.14, 0.195],
    [0.26, 0.315],
    [0.38, 0.46],
    [0.54, 0.6],
    [0.67, 0.745],
  ];
  const STAGE_LINE = [-1, 0, 1, 2, -1, 3, -1],
    BK = 4,
    LP = 6;
  const ZOOM = [0.795, 0.935],
    NAV_AT = 0.935,
    RIDE = [0.02, 0.44];
  const ASSEMBLE_MS = 1300;

  const gl = glCanvas.getContext("webgl", {
    premultipliedAlpha: true,
    antialias: false,
    alpha: true,
  });
  function fail() {
    section.style.display = "none";
    root.classList.remove("pintro");
    if (window.__heroEnter) window.__heroEnter();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  if (!gl) {
    fail();
    return;
  }

  const VS = `
precision highp float;
attribute vec2 a_s,a_k0,a_q1,a_q2,a_q3,a_q4,a_b,a_l;
attribute vec4 a_r,a_c0,a_cb,a_cl;
attribute vec4 a_qf;
attribute vec3 a_sz;
uniform vec2 u_res,u_C;
uniform float u_dpr,u_from,u_mix,u_hide,u_diag,u_dx,u_dxo,u_bs,u_slide,u_wipe;
uniform vec2 u_box;
varying vec4 v_c;
const vec3 PAPER=vec3(.933,.914,.867), ORANGE=vec3(1.,.357,.094);
float io(float x){x=clamp(x,0.,1.);return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.;}
vec2 qpos(vec2 q,float f){return f<.5?a_s:q;}
vec2 kpos(float k){
  if(k<-.5)return u_C+(a_s-u_C)*.45;
  if(k<.5)return a_k0;
  if(k<1.5)return qpos(a_q1,a_qf.x);
  if(k<2.5)return qpos(a_q2,a_qf.y);
  if(k<3.5)return qpos(a_q3,a_qf.z);
  if(k<4.5)return a_b;
  if(k<5.5)return qpos(a_q4,a_qf.w);
  return a_l;
}
vec4 qcol(float f){return f<.5?vec4(PAPER,0.):vec4(f>1.5?ORANGE:PAPER,1.);}
vec4 kcol(float k){
  if(k<-.5)return vec4(a_c0.rgb,.0);
  if(k<.5)return a_c0;
  if(k<1.5)return qcol(a_qf.x);
  if(k<2.5)return qcol(a_qf.y);
  if(k<3.5)return qcol(a_qf.z);
  if(k<4.5)return a_cb;
  if(k<5.5)return qcol(a_qf.w);
  return a_cl;
}
float ksz(float k){if(k<.5)return a_sz.x;if(k>3.5&&k<4.5)return a_sz.y;return a_sz.z;}
void main(){
  float ph=a_r.x,sp=a_r.y,dl=a_r.z;
  vec2 p;vec4 col;float sz;
  if(u_slide>.5){
    // text change: the old line breaks up and its particles spread evenly across the whole
    // screen; from there every particle converges on the new line in a wave that writes it from
    // the side it arrives from (leading edge first, slight overshoot), and the sharp text wipes
    // in behind the wave. One continuous journey per particle: old letter -> screen -> new letter.
    vec2 S=vec2(fract(ph*.1591+dl*.618)*u_res.x,fract(sp*7.31+dl*3.7)*u_res.y);
    vec4 c0=kcol(u_from),c1=kcol(u_from+1.);
    float sw=.36;
    if(u_mix<sw){
      float po=u_mix/sw,e=po*po*(3.-2.*po);
      p=mix(kpos(u_from),S,e);
      col=vec4(mix(c0.rgb,c1.rgb,e*.5),mix(c0.a,max(c0.a,c1.a)*.95,e));
      sz=mix(ksz(u_from),ksz(u_from+1.),e)*(1.+.45*e);
    }else{
      float t=(u_mix-sw)/(1.-sw);
      vec2 tg=kpos(u_from+1.);
      float ord=clamp((tg.x-u_box.x)/max(1.,u_box.y-u_box.x),0.,1.);
      float o2=u_dx>0.?1.-ord:ord;             // 0 = the edge facing the direction it comes from
      float l=clamp((t-o2*.45)/.55,0.,1.);
      float e=1.+2.4*pow(l-1.,3.)+1.4*pow(l-1.,2.);   // ease-out with a slight overshoot
      p=mix(S,tg,e);
      float rev=1.-smoothstep(u_wipe-.14,u_wipe,o2);  // already replaced by the sharp text
      col=vec4(mix(c0.rgb,c1.rgb,.5+.5*l),mix(max(c0.a,c1.a)*.95,c1.a,smoothstep(0.,.5,l))*(1.-rev));
      sz=ksz(u_from+1.)*(1.+.45*(1.-l));
    }
  }else{
    float m=io((u_mix-dl*.35)/.65);
    vec2 p0=kpos(u_from),p1=kpos(u_from+1.);
    // burst: fly outward from the centre through the particle's start, then pull into the next shape
    vec2 dir=p0-u_C;float L=length(dir);
    dir=normalize((L>1.?dir/L:vec2(cos(ph),sin(ph)))+vec2(cos(ph),sin(ph))*.55);
    float e=pow(sin(3.14159*m),.8)*step(-.5,u_from);
    p=mix(p0,p1,m)+(dir*e*u_diag*(.1+.22*sp)+vec2(-dir.y,dir.x)*e*u_diag*.06*(sp-.5))*u_bs;
    col=mix(kcol(u_from),kcol(u_from+1.),m);
    sz=mix(ksz(u_from),ksz(u_from+1.),m);
  }
  col.a*=1.-u_hide;
  gl_PointSize=sz*u_dpr;
  gl_Position=vec4((p/u_res*2.-1.)*vec2(1.,-1.),0.,1.);
  v_c=col;
}`;
  const FS = `
precision mediump float;
varying vec4 v_c;
void main(){
  float d=length(gl_PointCoord-.5);
  float al=v_c.a*smoothstep(.5,.32,d);
  if(al<.004)discard;
  gl_FragColor=vec4(v_c.rgb*al,al);
}`;
  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    fail();
    return;
  }
  gl.useProgram(prog);
  const U = {};
  [
    "u_res",
    "u_C",
    "u_dpr",
    "u_from",
    "u_mix",
    "u_hide",
    "u_diag",
    "u_dx",
    "u_dxo",
    "u_bs",
    "u_slide",
    "u_wipe",
    "u_box",
  ].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
  const ATTR = [
    ["a_s", 2],
    ["a_k0", 2],
    ["a_q1", 2],
    ["a_q2", 2],
    ["a_q3", 2],
    ["a_q4", 2],
    ["a_b", 2],
    ["a_l", 2],
    ["a_r", 4],
    ["a_c0", 4],
    ["a_cb", 4],
    ["a_cl", 4],
    ["a_qf", 4],
    ["a_sz", 3],
  ];
  const STRIDE = ATTR.reduce((s, a) => s + a[1], 0);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  let off = 0;
  ATTR.forEach(([n, size]) => {
    const loc = gl.getAttribLocation(prog, n);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, off * 4);
    off += size;
  });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  // Deterministic randoms so a resize rebuilds the same particles
  const rnd = (s) => {
    const x = Math.sin(s * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const ease = (x) => {
    x = Math.min(1, Math.max(0, x));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const ramp = (P, a, b) => clamp01((P - a) / (b - a));
  function shuffle(a, seed) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd(i * 1.37 + seed) * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function pick(a, n, seed) {
    shuffle(a, seed);
    return a.length > n ? a.slice(0, n) : a;
  }
  // Thin line points to an even spacing (one per grid cell) so outlines stay unbroken
  function thin(a, n) {
    for (let c = 1.5; c < 64; c += 0.5) {
      const seen = new Set(),
        out = [];
      for (const p of a) {
        const k = Math.floor(p[0] / c) + "," + Math.floor(p[1] / c);
        if (!seen.has(k)) {
          seen.add(k);
          out.push(p);
        }
      }
      if (out.length <= n) return out;
    }
    return a.slice(0, n);
  }
  function loadImg(url) {
    return new Promise((res, rej) => {
      const i = new Image();
      i.decoding = "async";
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
  }

  let bike = null,
    mac = null,
    N = 0,
    w = 0,
    h = 0,
    dpr = 1,
    scrollSprite = null;
  const zoom = { K: 2, zc: [0, 0], C: [0, 0] };
  const qSprites = [],
    stageBox = [];
  // pointer, in stage coordinates
  const mouse = { x: -9999, y: -9999, seen: 0 };
  // Magnifying lens: over a settled line, the letters under the pointer are shown enlarged in a
  // round lens that follows it, and the cursor is hidden. The lens shows the line's own sharp canvas.
  const LENS_ZOOM = 1.9;
  const lensEl = document.createElement("div");
  lensEl.className = "pstory-lens";
  lensEl.setAttribute("aria-hidden", "true");
  const lensCv = document.createElement("canvas");
  lensEl.appendChild(lensCv);
  sticky.appendChild(lensEl);
  let lensOn = 0,
    lensSrc = null;
  function lens(sp) {
    const r = sp && sp._box ? sp._box : null,
      inside =
        r &&
        performance.now() - mouse.seen < 3000 &&
        mouse.x > r[0] &&
        mouse.x < r[0] + r[2] &&
        mouse.y > r[1] &&
        mouse.y < r[1] + sp.height / dpr;
    const target = inside ? 1 : 0;
    lensOn += (target - lensOn) * 0.25;
    if (lensOn < 0.01) lensOn = 0;
    sticky.classList.toggle("pstory-nocursor", !!inside);
    if (!lensOn) {
      if (lensEl.style.opacity !== "0") lensEl.style.opacity = "0";
      return;
    }
    if (sp && lensSrc !== sp) {
      lensSrc = sp;
    }
    const src = lensSrc;
    if (!src) return;
    const R = Math.round(Math.min(w, h) * 0.11),
      D = R * 2,
      cd = Math.round(D * dpr);
    if (lensCv.width !== cd) {
      lensCv.width = cd;
      lensCv.height = cd;
      lensCv.style.width = D + "px";
      lensCv.style.height = D + "px";
    }
    const c = lensCv.getContext("2d"),
      b = src._box,
      z = LENS_ZOOM;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cd, cd);
    // the canvas pixel under the pointer goes to the lens centre, enlarged by z
    const sx = (mouse.x - b[0]) * dpr,
      sy = (mouse.y - b[1]) * dpr,
      half = cd / 2 / z;
    c.drawImage(src, sx - half, sy - half, half * 2, half * 2, 0, 0, cd, cd);
    lensEl.style.transform = `translate3d(${(mouse.x - R).toFixed(1)}px,${(mouse.y - R).toFixed(1)}px,0) scale(${(0.6 + 0.4 * lensOn).toFixed(3)})`;
    lensEl.style.opacity = lensOn.toFixed(3);
  }
  let scene = null;

  // Image to particle grid: draws the visible part of the image at one pixel per particle
  function grid(img, src, dst, target) {
    const sp = Math.sqrt((dst[2] * dst[3]) / target),
      cols = Math.max(2, Math.round(dst[2] / sp)),
      rows = Math.max(2, Math.round(dst[3] / sp));
    const c = document.createElement("canvas");
    c.width = cols;
    c.height = rows;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high";
    x.drawImage(img, src[0], src[1], src[2], src[3], 0, 0, cols, rows);
    const d = x.getImageData(0, 0, cols, rows).data,
      pts = [];
    const cw = dst[2] / cols,
      ch = dst[3] / rows;
    for (let y = 0; y < rows; y++)
      for (let X = 0; X < cols; X++) {
        const k = (y * cols + X) * 4;
        pts.push([
          dst[0] + (X + 0.5) * cw,
          dst[1] + (y + 0.5) * ch,
          d[k] / 255,
          d[k + 1] / 255,
          d[k + 2] / 255,
        ]);
      }
    return { pts, size: Math.max(cw, ch) * 1.25 };
  }
  // Draw into a scratch canvas and return inked pixels (viewport coords). Only the box that can
  // hold the drawing is rasterised and scanned; the box is snapped to the sampling grid and the
  // drawing is shifted by whole pixels, so the points are exactly those of a full-screen scan.
  function sample(draw, stepPx, test, box) {
    const pad = 8;
    const bx = Math.max(0, Math.floor((box[0] - pad) / stepPx) * stepPx),
      by = Math.max(0, Math.floor((box[1] - pad) / stepPx) * stepPx);
    const bw = Math.max(1, Math.min(w, Math.ceil(box[0] + box[2] + pad)) - bx),
      bh = Math.max(1, Math.min(h, Math.ceil(box[1] + box[3] + pad)) - by);
    const c = document.createElement("canvas");
    c.width = bw;
    c.height = bh;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.translate(-bx, -by);
    draw(x);
    const d = x.getImageData(0, 0, bw, bh).data,
      out = [];
    for (let y = 0; y < bh; y += stepPx)
      for (let X = 0; X < bw; X += stepPx) {
        const k = (y * bw + X) * 4;
        const t = test(d[k], d[k + 1], d[k + 2], d[k + 3]);
        if (t) out.push([X + bx, y + by, t]);
      }
    return out;
  }
  // Laptop particle targets from the mockup photo: alpha edges (body and screen outline) plus the bright aluminium
  function macPoints() {
    // only the laptop's own rectangle is drawn and scanned (whole-pixel offset, same points)
    const bx = Math.max(0, Math.floor(scene.ox) - 4),
      by = Math.max(0, Math.floor(scene.oy) - 4);
    const bw = Math.min(w, Math.ceil(scene.ox + scene.mw) + 4) - bx,
      bh = Math.min(h, Math.ceil(scene.oy + scene.mh) + 4) - by;
    const c = document.createElement("canvas");
    c.width = bw;
    c.height = bh;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(mac, scene.ox - bx, scene.oy - by, scene.mw, scene.mh);
    const d = x.getImageData(0, 0, bw, bh).data,
      A = (X, Y) =>
        X < 0 || Y < 0 || X >= bw || Y >= bh ? 0 : d[(Y * bw + X) * 4 + 3],
      out = [];
    for (let y = Math.max(2, 2 - by); y < Math.min(bh, h - 2 - by); y++)
      for (let X = Math.max(2, 2 - bx); X < Math.min(bw, w - 2 - bx); X++) {
        const a = A(X, y);
        if (a < 128) continue;
        const k = (y * bw + X) * 4,
          lum = (d[k] + d[k + 1] + d[k + 2]) / 3;
        if (
          A(X + 2, y) < 128 ||
          A(X - 2, y) < 128 ||
          A(X, y + 2) < 128 ||
          A(X, y - 2) < 128 ||
          (lum > 150 && (X + bx + y + by) % 3 === 0)
        )
          out.push([X + bx, y + by, 1]);
      }
    return out;
  }
  function makeSprite(box, draw) {
    const c = document.createElement("canvas");
    c.className = "pstory-sprite";
    c.setAttribute("aria-hidden", "true");
    c.width = Math.ceil(box[2] * dpr);
    c.height = Math.ceil(box[3] * dpr);
    c.style.left = box[0] + "px";
    c.style.top = box[1] + "px";
    c.style.width = box[2] + "px";
    c.style.height = box[3] + "px";
    const x = c.getContext("2d");
    x.scale(dpr, dpr);
    x.translate(-box[0], -box[1]);
    draw(x);
    vecCanvas.before(c);
    return c;
  }

  function wrapLines(x, str, maxW) {
    const words = str.split(" "),
      lines = [];
    let cur = "";
    for (const wd of words) {
      const t = cur ? cur + " " + wd : wd;
      if (x.measureText(t).width > maxW && cur) {
        lines.push(cur);
        cur = wd;
      } else cur = t;
    }
    lines.push(cur);
    return lines;
  }
  function questionLayout(q) {
    const F = Math.round(Math.min(w * 0.066, h * 0.115, 120));
    const x = document.createElement("canvas").getContext("2d");
    x.font = `700 ${F}px Urbanist, system-ui, sans-serif`;
    const lines = wrapLines(x, q.text, Math.min(w * 0.92, 1500));
    const lh = F * 1.08,
      y0 = h * 0.4 - ((lines.length - 1) * lh) / 2;
    const width = Math.max(...lines.map((l) => x.measureText(l).width));
    const box = [
      w / 2 - width / 2 - F * 0.3,
      y0 - F * 0.85,
      width + F * 0.6,
      (lines.length - 1) * lh + F * 1.7,
    ];
    const draw = (c, base, hi, shadow) => {
      c.font = `700 ${F}px Urbanist, system-ui, sans-serif`;
      c.textBaseline = "middle";
      c.textAlign = "left";
      if (shadow) {
        c.shadowColor = "rgba(4,10,6,.55)";
        c.shadowBlur = F * 0.35;
        c.shadowOffsetY = F * 0.04;
      }
      const sp = c.measureText(" ").width;
      lines.forEach((l, i) => {
        const ws = l.split(" "),
          wd = ws.map((v) => c.measureText(v).width);
        let X =
          w / 2 - (wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1)) / 2;
        ws.forEach((v, k) => {
          c.fillStyle =
            v.replace(/[^\w']/g, "").toLowerCase() === q.hl ? hi : base;
          c.fillText(v, X, y0 + i * lh);
          X += wd[k] + sp;
        });
      });
    };
    return { box, draw };
  }

  // ---- The laptop: a MacBook Pro mockup photo with the site drawn into its screen ----
  function buildScene() {
    const iw = mac.naturalWidth,
      ih = mac.naturalHeight,
      ks = iw / 1280;
    const [bx, by, bw, bh] = MAC_BODY.map((v) => v * ks),
      [sx0, sy0, sw0, sh0] = MAC_SCREEN.map((v) => v * ks);
    const s = Math.min((w * 0.62) / bw, (h * 0.8) / bh);
    const ox = w / 2 - (bx + bw / 2) * s,
      oy = h / 2 - (by + bh / 2) * s;
    const ix = ox + sx0 * s,
      iy = oy + sy0 * s,
      Wi = sw0 * s,
      Hi = sh0 * s;
    zoom.zc = [ix + Wi / 2, iy + Hi / 2];
    zoom.C = [w / 2, h / 2];
    zoom.K = Math.max(w / Wi, h / Hi) * 1.04;
    // the name group, in final full-page coordinates (shown on the screen at 1/K)
    const x = document.createElement("canvas").getContext("2d");
    let F = 200;
    x.font = `700 ${F}px Urbanist, system-ui, sans-serif`;
    F = Math.min(
      (F * (w * 0.84)) / x.measureText(NAME_A + " " + NAME_B).width,
      h * 0.28,
    );
    x.font = `700 ${F}px Urbanist, system-ui, sans-serif`;
    const sp = x.measureText(" ").width,
      wa = x.measureText(NAME_A).width,
      wb = x.measureText(NAME_B).width;
    const m = x.measureText(NAME_A + " " + NAME_B);
    const asc = m.actualBoundingBoxAscent || F * 0.72,
      desc = m.actualBoundingBoxDescent || F * 0.02;
    const x0 = w / 2 - (wa + sp + wb) / 2,
      base = h / 2 + (asc - desc) / 2,
      pad = F * 0.1;
    const sel = {
      x: x0 - pad,
      y: base - asc - pad,
      w: wa + sp + wb + pad * 2,
      h: asc + desc + pad * 2,
    };
    const navEl = document.querySelector(".nav");
    const nr = navEl
      ? navEl.getBoundingClientRect()
      : { left: w * 0.1, top: 18, width: w * 0.8, height: 64 };
    return {
      ox,
      oy,
      mw: iw * s,
      mh: ih * s,
      ix,
      iy,
      Wi,
      Hi,
      F,
      sp,
      wa,
      wb,
      asc,
      desc,
      x0,
      base,
      sel,
      nav: { x: nr.left, y: nr.top, w: nr.width, h: nr.height },
      hs: Math.max(7, F * 0.045),
      lw: Math.max(1.5, F * 0.008),
      tagF: Math.max(13, F * 0.09),
    };
  }
  // parts: "lines" (outlines the particles form) | "fills" (screen content the particles form) | "all" (the real drawing)
  function drawScene(c, Z, parts, col) {
    const S = scene,
      K = zoom.K,
      zc = zoom.zc,
      Cc = zoom.C;
    const cx = zc[0] + ((Cc[0] - zc[0]) * (Z - 1)) / (K - 1),
      cy = zc[1] + ((Cc[1] - zc[1]) * (Z - 1)) / (K - 1);
    const lines = parts === "lines",
      fills = parts !== "lines",
      real = parts === "all";
    const pill = (X, Y, W, H, r) => {
      c.beginPath();
      if (c.roundRect) c.roundRect(X, Y, W, H, r);
      else c.rect(X, Y, W, H);
    };
    // laptop body (zooms by Z around the screen centre)
    if (real) {
      c.save();
      c.translate(cx, cy);
      c.scale(Z, Z);
      c.translate(-zc[0], -zc[1]);
      c.fillStyle = "#111111";
      c.fillRect(S.ix - 1, S.iy - 1, S.Wi + 2, S.Hi + 2);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(mac, S.ox, S.oy, S.mw, S.mh);
      c.restore();
    }
    // site content on the screen (laid out full-size, shown at Z/K)
    c.save();
    c.translate(cx, cy);
    c.scale(Z / K, Z / K);
    c.translate(-Cc[0], -Cc[1]);
    const n = S.nav,
      sel = S.sel,
      F = S.F,
      hs = S.hs,
      lw = S.lw;
    if (lines) {
      c.strokeStyle = col.paper;
      c.lineWidth = 2 * K;
      pill(n.x + 1, n.y + 1, n.w - 2, n.h - 2, n.h / 2);
      c.stroke();
    }
    if (real) {
      c.strokeStyle = "rgba(238,233,221,.35)";
      c.lineWidth = Math.max(1, K / Math.max(Z, 1));
      pill(n.x + 1, n.y + 1, n.w - 2, n.h - 2, n.h / 2);
      c.stroke();
    }
    if (fills) {
      c.fillStyle = col.orange;
      c.beginPath();
      c.arc(n.x + n.h * 0.5, n.y + n.h / 2, n.h * 0.24, 0, Math.PI * 2);
      c.fill();
    }
    if (fills) {
      c.font = `700 ${F}px Urbanist, system-ui, sans-serif`;
      c.textBaseline = "alphabetic";
      c.textAlign = "left";
      c.fillStyle = col.paper;
      c.fillText(NAME_A, S.x0, S.base);
      c.fillStyle = col.orange;
      c.fillText(NAME_B, S.x0 + S.wa + S.sp, S.base);
    }
    if (lines || real) {
      c.strokeStyle = col.blue;
      c.lineWidth = lw * Math.max(1, (K / Z) * 0.5);
      c.strokeRect(sel.x, sel.y, sel.w, sel.h);
      for (const [hx, hy] of [
        [sel.x, sel.y],
        [sel.x + sel.w, sel.y],
        [sel.x, sel.y + sel.h],
        [sel.x + sel.w, sel.y + sel.h],
      ]) {
        c.fillStyle = col.white;
        c.fillRect(hx - hs / 2, hy - hs / 2, hs, hs);
        c.strokeRect(hx - hs / 2, hy - hs / 2, hs, hs);
      }
    }
    if (fills) {
      const tagF = S.tagF,
        label = `${Math.round(sel.w)} × ${Math.round(sel.h)}`;
      c.font = `600 ${tagF * 0.9}px Urbanist, system-ui, sans-serif`;
      const lwid = c.measureText(label).width,
        lh = tagF * 1.4,
        lx = sel.x + sel.w / 2 - (lwid + tagF) / 2,
        ly = sel.y + sel.h + F * 0.06;
      c.fillStyle = col.blue;
      pill(lx, ly, lwid + tagF, lh, 4);
      c.fill();
      c.fillStyle = col.white;
      c.textBaseline = "middle";
      c.fillText(label, lx + tagF / 2, ly + lh / 2 + 1);
      const s = F * 0.2,
        ux = sel.x + sel.w - F * 0.02,
        uy = sel.y + sel.h + F * 0.05;
      c.fillStyle = col.orange;
      c.beginPath();
      c.moveTo(ux, uy);
      c.lineTo(ux, uy + s);
      c.lineTo(ux + s * 0.28, uy + s * 0.74);
      c.lineTo(ux + s * 0.5, uy + s * 1.08);
      c.lineTo(ux + s * 0.64, uy + s * 1.01);
      c.lineTo(ux + s * 0.43, uy + s * 0.67);
      c.lineTo(ux + s * 0.78, uy + s * 0.67);
      c.closePath();
      c.fill();
      c.font = `700 ${tagF}px Urbanist, system-ui, sans-serif`;
      const tw = c.measureText("You").width,
        tx = ux + s * 0.8,
        ty = uy + s * 0.95,
        th = tagF * 1.6;
      c.fillStyle = col.orange;
      pill(tx, ty, tw + tagF * 1.2, th, th / 2);
      c.fill();
      c.fillStyle = col.white;
      c.textBaseline = "middle";
      c.fillText("You", tx + tagF * 0.6, ty + th / 2 + 1);
    }
    c.restore();
  }
  let lastZ = -1;
  function paintScene(Z) {
    if (Z === lastZ) return;
    lastZ = Z;
    const c = vecCanvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    drawScene(c, Z, "all", {
      paper: C.paper,
      orange: C.orange,
      blue: C.blue,
      white: "#ffffff",
    });
  }

  // ---- First-person ride, scrubbed by the scroll ----
  // The footage never plays on its own: the (eased) scroll position picks the frame. A new seek
  // is only issued once the previous one has finished, so fast scrolling never queues a backlog.
  function driveRide(t01) {
    const d = rideVideo.duration;
    if (!d || rideVideo.readyState < 1 || rideVideo.seeking) return;
    const target = Math.min(d - 0.05, Math.max(0, t01 * d));
    if (Math.abs(rideVideo.currentTime - target) > 1 / 30)
      rideVideo.currentTime = target;
  }

  // yields to the browser between setup steps, so no single task blocks the page for long
  const pause = () => new Promise((r) => setTimeout(r, 0));
  async function layout() {
    w = Math.max(1, sticky.clientWidth);
    h = Math.max(1, sticky.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const cv of [glCanvas, vecCanvas]) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    qSprites.forEach((s) => s.remove());
    qSprites.length = 0;
    stageBox.length = 0;
    lastMask.length = 0;
    if (scrollSprite) scrollSprite.remove();
    lastZ = -1;
    lastOp = [];
    lastX = [];
    const diag = Math.hypot(w, h);

    // "Let's begin...", centred on the dark screen, with a scroll-mouse cue under it
    const SF = Math.round(Math.min(w * 0.07, h * 0.125)),
      track = SF * -0.01;
    const mc = document.createElement("canvas").getContext("2d");
    mc.font = `700 ${SF}px Urbanist, system-ui, sans-serif`;
    const letters = [..."Let's begin..."],
      lw2 = letters.map((l) => mc.measureText(l).width);
    const sw = lw2.reduce((a, b) => a + b, 0) + track * (letters.length - 1);
    const drawScroll = (c, col) => {
      c.font = `700 ${SF}px Urbanist, system-ui, sans-serif`;
      c.textBaseline = "middle";
      c.textAlign = "left";
      c.fillStyle = col;
      let X = w / 2 - sw / 2;
      letters.forEach((l, i) => {
        c.fillText(l, X, h / 2);
        X += lw2[i] + track;
      });
    };
    scrollSprite = makeSprite(
      [w / 2 - sw / 2 - SF * 0.2, h / 2 - SF * 0.8, sw + SF * 0.4, SF * 1.6],
      (c) => drawScroll(c, C.paper),
    );
    stageBox[0] = [w / 2 - sw / 2, w / 2 + sw / 2];
    cueEl.style.top = h / 2 + SF * 1.05 + "px";

    // Bike: full screen (the photo was widened with grass, so covering the screen never cuts into it)
    const bw0 = bike.naturalWidth,
      bh0 = bike.naturalHeight,
      bsc = Math.max(w / bw0, h / bh0);
    const bvw = w / bsc,
      bvh = h / bsc;
    const B = grid(
      bike,
      [(bw0 - bvw) / 2, (bh0 - bvh) / 2, bvw, bvh],
      [0, 0, w, h],
      26000,
    );
    await pause();

    N = B.pts.length;
    const P0 = {
      pts: pick(
        sample(
          (c) => drawScroll(c, "#fff"),
          2,
          (r, g, b, a) => (a > 140 ? 1 : 0),
          [
            w / 2 - sw / 2 - SF * 0.2,
            h / 2 - SF * 0.8,
            sw + SF * 0.4,
            SF * 1.6,
          ],
        ),
        Math.round(N * 0.36),
        4,
      ),
      size: 2.4,
    };

    // Questions
    const qPts = [];
    for (let qi = 0; qi < QUESTIONS.length; qi++) {
      await pause();
      const q = QUESTIONS[qi],
        L = questionLayout(q);
      qSprites.push(
        makeSprite(
          [
            L.box[0] - L.box[3] * 0.3,
            L.box[1] - L.box[3] * 0.3,
            L.box[2] + L.box[3] * 0.6,
            L.box[3] * 1.6,
          ],
          (c) => L.draw(c, C.paper, C.orange, true),
        ),
      );
      stageBox[STAGE_LINE.indexOf(qi)] = [L.box[0], L.box[0] + L.box[2]];
      const pts = sample(
        (c) => L.draw(c, "#fff", "#f00"),
        2,
        (r, g, b, a) => (a > 140 ? (g < 120 ? 2 : 1) : 0),
        L.box,
      );
      qPts.push(pick(pts, Math.round(N * 0.36), 7 + qi));
    }
    await pause();

    // Laptop scene, sampled from the same vector drawing that replaces it
    scene = buildScene();
    const tag = {
      paper: "#ffffff",
      orange: "#ff0000",
      blue: "#0000ff",
      white: "#ffffff",
    };
    const cls = (r, g, b, a) =>
      a < 90 ? 0 : b > 160 && r < 120 ? 3 : r > 160 && g < 110 ? 2 : 1;
    const lp = thin(macPoints(), Math.round(N * 0.4));
    await pause();
    const fp = pick(
      sample((c) => drawScene(c, 1, "fills", tag), 1, cls, [
        scene.ix,
        scene.iy,
        scene.Wi,
        scene.Hi,
      ]),
      Math.round(N * 0.3),
      5,
    );
    await pause();
    const lap = lp.concat(fp);

    // Assign shapes to particles (random mapping, so every change is a proper burst)
    const order = (seed) => shuffle([...Array(N).keys()], seed);
    const mapTo = (pts, seed) => {
      const a = new Int32Array(N).fill(-1),
        o = order(seed);
      pts.forEach((p, k) => {
        a[o[k]] = k;
      });
      return a;
    };
    const m0 = mapTo(P0.pts, 1),
      mb = mapTo(B.pts, 2);
    await pause();
    const ml = mapTo(lap, 3),
      mq = qPts.map((pts, qi) => mapTo(pts, 21 + qi));
    await pause();

    const data = new Float32Array(N * STRIDE);
    for (let i = 0; i < N; i++) {
      if (i === N >> 1) await pause();
      const o = i * STRIDE;
      // off-screen point each particle flies to when a shape doesn't need it
      const ang = rnd(i + 0.1) * Math.PI * 2,
        dist = diag * (0.55 + rnd(i + 0.2) * 0.3);
      const sx = w / 2 + Math.cos(ang) * dist,
        sy = h / 2 + Math.sin(ang) * dist;
      data[o] = sx;
      data[o + 1] = sy;
      const set = (j, p) => {
        data[o + j] = p ? p[0] : sx;
        data[o + j + 1] = p ? p[1] : sy;
      };
      const p0 = m0[i] >= 0 ? P0.pts[m0[i]] : null;
      set(2, p0);
      const qf = [0, 0, 0, 0];
      for (let qi = 0; qi < NQ; qi++) {
        const k = mq[qi][i];
        const p = k >= 0 ? qPts[qi][k] : null;
        set(4 + qi * 2, p);
        if (p) qf[qi] = p[2];
      }
      const pb = mb[i] >= 0 ? B.pts[mb[i]] : null;
      set(12, pb);
      const pl = ml[i] >= 0 ? lap[ml[i]] : null;
      set(14, pl);
      data[o + 16] = rnd(i + 0.5) * 6.2832;
      data[o + 17] = rnd(i + 0.6);
      data[o + 18] = rnd(i + 0.7);
      data[o + 19] = 0;
      if (p0) {
        data[o + 20] = PAPER[0];
        data[o + 21] = PAPER[1];
        data[o + 22] = PAPER[2];
        data[o + 23] = 1;
      }
      if (pb) {
        data[o + 24] = pb[2];
        data[o + 25] = pb[3];
        data[o + 26] = pb[4];
        data[o + 27] = 1;
      }
      if (pl) {
        const c = pl[2] === 2 ? ORANGE : pl[2] === 3 ? BLUE : PAPER;
        data[o + 28] = c[0];
        data[o + 29] = c[1];
        data[o + 30] = c[2];
        data[o + 31] = 1;
      }
      data[o + 32] = qf[0];
      data[o + 33] = qf[1];
      data[o + 34] = qf[2];
      data[o + 35] = qf[3];
      data[o + 36] = P0.size;
      data[o + 37] = B.size;
      data[o + 38] = 2.4;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }

  // Scroll progress, eased towards each frame (dt-normalised 0.05 @ 60fps)
  let raw = 0,
    smooth = -1,
    last = 0,
    raf = 0,
    visible = false,
    ready = false,
    lastOp = [],
    lastX = [],
    t0 = 0;
  function readRaw() {
    const r = section.getBoundingClientRect(),
      total = r.height - window.innerHeight;
    return total > 0 ? clamp01(-r.top / total) : 0;
  }
  function setOp(i, el, v) {
    if (!el) return;
    v = Math.round(v * 1000) / 1000;
    if (lastOp[i] !== v) {
      lastOp[i] = v;
      el.style.opacity = v;
      el.style.visibility = v > 0 ? "visible" : "hidden";
    }
  }
  const lastMask = [];
  function setMask(li, el, k, wipe, dxIn) {
    if (!el) return;
    let m = "";
    const r =
      el._box ||
      (el._box = [
        parseFloat(el.style.left),
        parseFloat(el.style.top),
        parseFloat(el.style.width),
      ]);
    if (wipe >= 0 && wipe < 1.15) {
      const bx = stageBox[k],
        fx =
          dxIn > 0
            ? bx[1] - wipe * (bx[1] - bx[0])
            : bx[0] + wipe * (bx[1] - bx[0]),
        x = fx - r[0],
        soft = 40;
      m =
        dxIn > 0
          ? `linear-gradient(to right,transparent ${(x - soft).toFixed(0)}px,#000 ${x.toFixed(0)}px)`
          : `linear-gradient(to right,#000 ${x.toFixed(0)}px,transparent ${(x + soft).toFixed(0)}px)`;
    }
    if (lastMask[li] !== m) {
      lastMask[li] = m;
      el.style.webkitMaskImage = m;
      el.style.maskImage = m;
    }
  }
  function setX(i, el, x) {
    if (!el) return;
    x = Math.round(x * 10) / 10;
    if (lastX[i] !== x) {
      lastX[i] = x;
      el.style.transform = x ? `translate3d(${x}px,0,0)` : "";
    }
  }
  function stageAt(P) {
    let from = 0,
      mix = 0;
    for (let k = 0; k < KF.length; k++) {
      if (P >= KF[k][1]) {
        from = k + 1;
        mix = 0;
      } else {
        if (P >= KF[k][0]) {
          from = k;
          mix = (P - KF[k][0]) / (KF[k][1] - KF[k][0]);
        }
        break;
      }
    }
    return [from, mix];
  }
  // Sharp version of a settled stage: in once its particles land, out just before the next burst
  function hold(P, k) {
    const a = KF[k - 1][1],
      b = KF[k] ? KF[k][0] : 2;
    return ramp(P, a - 0.004, a + 0.02) * (1 - ramp(P, b - 0.014, b));
  }
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(64, t - last) : 16.7;
    last = t;
    raw = readRaw();
    if (smooth < 0) smooth = raw;
    smooth += (raw - smooth) * (1 - Math.pow(0.95, dt / 16.7));
    if (Math.abs(raw - smooth) < 0.00005) smooth = raw;
    const P = smooth;
    // on load the particles gather into "Let's begin..." by themselves
    const asm = raw > KF[0][0] ? 1 : ease((t - t0) / ASSEMBLE_MS);
    let [from, mix] = stageAt(P);
    if (from === 0 && mix === 0 && asm < 1) {
      from = -1;
      mix = asm;
    }
    const bikeReady = bikeEl.complete && bikeEl.naturalWidth > 0 ? 1 : 0;
    // "Let's begin..." and the intro lines are sharp text over their particles. Text-to-text moves
    // slide (the old line shoots out one side, the new one flies in from the other); moves to or
    // from the bike photo are bursts, and a line that arrives by burst fades in once it has landed.
    const isText = (k) => k === 0 || (k > 0 && STAGE_LINE[k] >= 0);
    const tOp = new Array(KF.length + 1).fill(0),
      tX = new Array(KF.length + 1).fill(0);
    const slide = mix > 0 && isText(from) && isText(from + 1),
      dxIn = (from % 2 === 0 ? 1 : -1) * w * 1.15;
    if (from === -1) tOp[0] = ramp(asm, 0.82, 1);
    else if (slide) {
      // old sharp line gives way to its particles at once; the new one is revealed by a wipe
      tOp[from] = 1 - ramp(mix, 0, 0.05);
      tOp[from + 1] = mix > 0.55 ? 1 : 0;
    } else if (mix === 0 && isText(from)) {
      let o = isText(from + 1)
        ? 1
        : 1 - ramp(P, KF[from][0] - 0.014, KF[from][0]);
      if (from > 0 && !isText(from - 1))
        o *= ramp(P, KF[from - 1][1] - 0.004, KF[from - 1][1] + 0.02);
      tOp[from] = o;
    }
    const wipe = slide ? ramp(mix, 0.62, 0.97) * 1.16 : 0;
    const crisp = new Array(LP + 1).fill(0);
    crisp[BK] = hold(P, BK) * bikeReady;
    crisp[LP] = ramp(P, KF[LP - 1][1] - 0.004, KF[LP - 1][1] + 0.02);
    const settledLine =
      !slide &&
      mix === 0 &&
      from > 0 &&
      STAGE_LINE[from] >= 0 &&
      tOp[from] > 0.98;
    lens(settledLine ? qSprites[STAGE_LINE[from]] : null);
    const hide = slide
      ? 0
      : from === -1
        ? tOp[0]
        : mix === 0
          ? isText(from)
            ? tOp[from]
            : crisp[from]
          : 0;
    if (hide < 0.999) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.u_res, w, h);
      gl.uniform2f(U.u_C, w / 2, h / 2);
      gl.uniform1f(U.u_dpr, dpr);
      gl.uniform1f(U.u_diag, Math.hypot(w, h));
      gl.uniform1f(U.u_from, from);
      gl.uniform1f(U.u_mix, mix);
      gl.uniform1f(U.u_hide, hide);
      // lines alternate: in from the right, then the left, then the right; the outgoing one leaves the other way
      gl.uniform1f(U.u_slide, slide ? 1 : 0);
      gl.uniform1f(U.u_dx, slide ? dxIn : 0);
      gl.uniform1f(U.u_dxo, slide ? -dxIn : 0);
      const bx = (slide && stageBox[from + 1]) || [0, w];
      gl.uniform2f(U.u_box, bx[0], bx[1]);
      gl.uniform1f(U.u_wipe, wipe);

      gl.uniform1f(U.u_bs, isText(from) && !isText(from + 1) ? 0.6 : 1);
      gl.drawArrays(gl.POINTS, 0, N);
      setOp(9, glCanvas, 1);
    } else setOp(9, glCanvas, 0);
    setOp(0, scrollSprite, tOp[0]);
    setX(0, scrollSprite, tX[0]);
    setOp(1, cueEl, from === -1 || (from === 0 && mix === 0) ? tOp[0] : 0);
    STAGE_LINE.forEach((li, k) => {
      if (li >= 0) {
        setOp(20 + li, qSprites[li], tOp[k]);
        setMask(li, qSprites[li], k, slide && k === from + 1 ? wipe : -1, dxIn);
      }
    });
    setOp(5, bikeEl, crisp[BK]);
    setOp(6, vecCanvas, crisp[LP]);
    if (crisp[LP] > 0)
      paintScene(Math.pow(zoom.K, ease(ramp(P, ZOOM[0], ZOOM[1]))));
    const fa =
      ramp(P, RIDE[0], RIDE[0] + 0.05) * (1 - ramp(P, RIDE[1] - 0.07, RIDE[1]));
    setOp(7, rideEl, fa);
    if (fa > 0) driveRide(ramp(P, RIDE[0] + 0.02, RIDE[1] - 0.02));
    root.classList.toggle("pintro-nav", P >= NAV_AT);
    if (visible) raf = requestAnimationFrame(frame);
  }
  function startLoop() {
    if (ready && visible && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const r = sticky.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.seen = performance.now();
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => {
    mouse.seen = 0;
  });
  new IntersectionObserver(
    (es) => {
      const e = es[es.length - 1];
      visible = e.isIntersecting;
      if (visible) startLoop();
      else root.classList.toggle("pintro-nav", e.boundingClientRect.top < 0);
    },
    { rootMargin: "100px 0px" },
  ).observe(section);
  let rt = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (ready) {
        ready = false;
        layout().then(() => {
          ready = true;
          startLoop();
        });
      }
    }, 180);
  });
  glCanvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    ready = false;
  });

  const fonts =
    document.fonts && document.fonts.load
      ? Promise.all([
          document.fonts.load('700 100px "Urbanist"'),
          document.fonts.load('700 100px "Urbanist"'),
        ]).catch(() => {})
      : Promise.resolve();
  Promise.all([loadImg(BIKE_SMALL_URL), loadImg(MAC_URL), fonts])
    .then(([b, m]) => {
      bike = b;
      mac = m;
      layout().then(() => {
        ready = true;
        section.classList.add("is-ready");
        t0 = performance.now();
        startLoop();
      });
      // the sharp bike photo is only needed a few screens in, so it loads once the intro is running
      setTimeout(() => {
        bikeEl.src = BIKE_URL;
        rideVideo.poster = RIDE_POSTER;
        const c = navigator.connection;
        if (!(c && c.saveData)) {
          rideVideo.preload = "auto";
          rideVideo.src = RIDE_URL;
          rideVideo.pause();
        }
      }, 400);
    })
    .catch(fail);
})();
