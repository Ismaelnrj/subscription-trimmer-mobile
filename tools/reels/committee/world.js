// THE RENEWAL COMMITTEE: the reusable miniature world. Every episode imports this and only blocks
// its own shots. Same set, same characters, same light, same lens, so continuity is by construction.
// See README.md in this folder for the bible. Textures in assets/ were generated once (Higgsfield,
// GPT Image 2.6, 2026-12-14); every character, prop, word and number is drawn here in code.
/* eslint-disable import/no-unresolved -- three.js is installed outside the app on purpose (see
   tools/reels/motion/render.js), so the app's lockfile never changes for a video; the page's import
   map resolves it at render time. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const W = 1080, H = 1920, STEP = 1 / 12;
export const INK = '#171D1B', PAPER = '#EEE3CF', BRASS = '#B99B62', TEAL = '#527D73', BURGUNDY = '#803B42', WALNUT = '#47342B';
export const RED = '#A8322B';
export const SERIF = '"EB Garamond", Georgia, serif', SANS = 'M, Montserrat, sans-serif';

// ---------- small maths ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const easeOut = (p) => 1 - Math.pow(1 - p, 3);
export const easeIn = (p) => p * p * p;
export const arc = (p) => 4 * p * (1 - p); // a hop: 0 at both ends, 1 at the top
export function rand(seed) { // deterministic, so a frame always renders the same
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Stop motion boil: each 12 fps frame, every puppet sits a hair differently, as a hand moved it.
export const boil = (id, frame, amt) => { const r = rand(id * 7919 + frame * 104729); return (r() - 0.5) * 2 * amt; };
// Several keys on one value: keys = [[t, v], ...], eased between neighbours.
export function keys(t, ks, fn = ease) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], fn(seg(t, ks[i - 1][0], ks[i][0])));
  return ks[ks.length - 1][1];
}

// ---------- textures ----------
export const images = {};
export async function loadAssets(names) {
  await Promise.all(names.map((n) => new Promise((res, rej) => { const i = new Image(); i.onload = () => { images[n] = i; res(); }; i.onerror = rej; i.src = `assets/${n}.jpg`; })));
}
function texFromImage(img, repeat = [1, 1]) {
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat); t.anisotropy = 8; t.needsUpdate = true; return t;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const out = { canvas: c, ctx, tex, redraw: (...a) => { ctx.clearRect(0, 0, w, h); draw(ctx, w, h, ...a); tex.needsUpdate = true; } };
  out.redraw(); return out;
}
// The paper image as a ground, cropped to fill.
export function ground(ctx, img, w, h, tint) {
  const s = Math.max(w / img.width, h / img.height);
  ctx.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
  if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, w, h); }
}
// Ink is never flat black on paper: a slightly transparent, slightly rough print.
export function inkText(ctx, text, x, y, { size = 40, font = SERIF, weight = 700, color = INK, align = 'center', spacing = 0, alpha = 0.92, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (spacing) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(text, 0, 0); ctx.restore();
}
export function stamp(ctx, text, x, y, { size = 46, rot = -0.12, color = RED, alpha = 0.85, sub = '' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.font = `700 ${size}px ${SERIF}`; ctx.letterSpacing = `${size * 0.12}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 0.9, h = size * (sub ? 1.9 : 1.45);
  ctx.lineWidth = size * 0.09; roundRect(ctx, -w / 2, -h / 2, w, h, size * 0.18); ctx.stroke();
  ctx.lineWidth = size * 0.03; roundRect(ctx, -w / 2 + size * 0.14, -h / 2 + size * 0.14, w - size * 0.28, h - size * 0.28, size * 0.12); ctx.stroke();
  ctx.fillText(text, 0, sub ? -size * 0.22 : size * 0.04);
  if (sub) { ctx.font = `700 ${size * 0.42}px ${SERIF}`; ctx.letterSpacing = `${size * 0.1}px`; ctx.fillText(sub, 0, size * 0.5); }
  // worn rubber: knock random flecks out of the ink
  const r = rand(text.length * 131 + Math.round(x)); ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.5 * r(); ctx.beginPath(); ctx.arc((r() - 0.5) * w, (r() - 0.5) * h, r() * size * 0.06, 0, 7); ctx.fill(); }
  ctx.restore();
}
export function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// ---------- eyes: cut paper whites, ink pupils, lids in the character's own material ----------
export function makeEyes({ width, lid = PAPER, spacing = 0.27, size = 1, bags = false, brows = true, browColor = INK }) {
  // brow: raise (-1 low .. 1 high); browTilt: inner ends down (stern) when positive; browL/browR: one side only
  const st = { open: 1, lookX: 0, lookY: 0, tilt: 0, lower: 0, size, brow: 0, browTilt: 0, browL: 0, browR: 0 };
  const ct = canvasTex(512, 256, (ctx, w, h) => {
    for (const side of [-1, 1]) {
      const cx = w / 2 + side * spacing * w, cy = h / 2, rx = 62 * st.size, ry = 74 * st.size;
      ctx.save(); ctx.translate(cx, cy);
      if (st.open < 0.15) { // shut: a curved ink lid, not an empty outline
        ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-rx * 0.9, 0); ctx.quadraticCurveTo(0, ry * 0.42, rx * 0.9, 0); ctx.stroke();
      } else {
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.fillStyle = '#F4EBD8'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(st.lookX * rx * 0.42, st.lookY * ry * 0.38 + 6, rx * 0.46, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(st.lookX * rx * 0.42 - rx * 0.16, st.lookY * ry * 0.38 - ry * 0.1, rx * 0.11, 0, 7); ctx.fill();
      // upper lid: everything above a tilted line, in the character's own colour
      const ly = -ry + 2 * ry * (1 - st.open), t = st.tilt * side;
      ctx.fillStyle = lid; ctx.beginPath(); ctx.moveTo(-rx - 5, ly + Math.tan(t) * (-rx)); ctx.lineTo(rx + 5, ly + Math.tan(t) * rx);
      ctx.lineTo(rx + 5, -ry - 5); ctx.lineTo(-rx - 5, -ry - 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-rx - 5, ly + Math.tan(t) * (-rx)); ctx.lineTo(rx + 5, ly + Math.tan(t) * rx); if (st.open < 0.98) ctx.stroke();
      if (st.lower > 0) { // a smile or a squint pushes the lower lid up
        const by = ry - 2 * ry * st.lower * 0.55; ctx.fillStyle = lid; ctx.beginPath(); ctx.moveTo(-rx - 5, ry + 5); ctx.quadraticCurveTo(0, by - ry * 0.35 * st.lower, rx + 5, ry + 5); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.stroke();
      }
      if (brows) { // ink brows: the cheapest, most readable expression a flat face can have
        const raise = st.brow + (side < 0 ? st.browL : st.browR);
        ctx.save(); ctx.translate(0, -ry - 24 - raise * 18); ctx.rotate(-side * st.browTilt);
        ctx.strokeStyle = browColor; ctx.lineWidth = 11; ctx.lineCap = 'round'; // on a dark card, ink brows vanish: those pass a light colour
        ctx.beginPath(); ctx.moveTo(-rx * 0.78, 4); ctx.quadraticCurveTo(0, -10, rx * 0.78, 4); ctx.stroke(); ctx.restore();
      }
      if (bags) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(0, ry * 0.55, rx * 0.95, ry * 0.75, 0, 0.35, Math.PI - 0.35); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.restore();
    }
  });
  const mat = new THREE.MeshStandardMaterial({ map: ct.tex, transparent: true, roughness: 0.9, alphaTest: 0.02 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width / 2), mat);
  return { mesh, st, set(o) { Object.assign(st, o); ct.redraw(); } };
}
// Blinks at given times (each 0.18 s), on top of whatever lid the pose asks for.
export const blink = (t, times) => times.some((b) => t >= b && t < b + 0.18) ? 0.05 : 1;

// ---------- card characters: tickets and cards that bend like paper ----------
// The card stands on its bottom edge at the group origin. bend curls it forward (top towards the
// camera, radians over its height); lean tips it sideways; squash flattens it on landing.
export function makeCard({ name, w, h, d = 0.08, face, back, edge = PAPER, eyes, attach = [] }) {
  const g = new THREE.Group(); g.name = name;
  const geo = new THREE.BoxGeometry(w, h, d, 1, 40, 1); geo.translate(0, h / 2, 0);
  const base = geo.attributes.position.array.slice();
  const ft = canvasTex(512, Math.round(512 * h / w), face);
  const backMat = new THREE.MeshStandardMaterial({ map: back, roughness: 0.92 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: edge, roughness: 0.9 });
  const mats = [edgeMat, edgeMat, edgeMat, edgeMat, new THREE.MeshStandardMaterial({ map: ft.tex, roughness: 0.86 }), backMat];
  const mesh = new THREE.Mesh(geo, mats); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  const parts = []; // things stuck to the face: eyes, a label; they follow the bend
  const ey = eyes ? makeEyes({ width: w * 0.92, ...eyes }) : null;
  // ext: how far a flat part reaches from where it is pinned. A curled face bulges past a flat part by
  // k * ext^2 / 2 at that distance, so the part is lifted by that much or the paper swallows its edge.
  if (ey) parts.push({ obj: ey.mesh, y: eyes.y * h, z: d / 2 + 0.012, ext: w * 0.92 / 4 });
  for (const a of attach) parts.push({ obj: a.obj, y: a.y * h, z: d / 2 + (a.z ?? 0.02), ext: a.ext ?? 0 });
  for (const p of parts) g.add(p.obj);
  let lastBend = null;
  const place = (y, z, k) => { // a point on the curled face at height y, depth z
    if (Math.abs(k) < 1e-5) return [y, z, 0];
    const th = k * y; return [Math.sin(th) / k - z * Math.sin(th), (1 - Math.cos(th)) / k + z * Math.cos(th), th];
  };
  const c = {
    name, group: g, mesh, eyes: ey, face: ft, w, h,
    pose({ x = 0, y = 0, z = 0, rotY = 0, lean = 0, bend = 0, squash = 1, tipX = 0 } = {}) {
      const k = bend / h;
      if (lastBend !== k) {
        const pos = geo.attributes.position.array;
        for (let i = 0; i < pos.length; i += 3) { const [ny, nz] = place(base[i + 1], base[i + 2], k); pos[i] = base[i]; pos[i + 1] = ny; pos[i + 2] = nz; }
        geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); lastBend = k;
        for (const p of parts) { const [py, pz, th] = place(p.y, p.z + Math.abs(k) * p.ext * p.ext * 0.6, k); p.obj.position.set(0, py, pz); p.obj.rotation.set(th, 0, 0); } // the face's own tilt there: R_x(th) takes +z to the face normal
      }
      g.position.set(x, y, z); g.rotation.set(tipX, rotY, lean);
      g.scale.set(1 / Math.sqrt(squash), squash, 1);
    },
  };
  c.pose();
  return c;
}

// ---------- the wallet: a worn coin purse with a kiss lock ----------
export function makeWallet() {
  const g = new THREE.Group(); g.name = 'wallet';
  const leather = canvasTex(1024, 512, (ctx, w, h) => {
    ground(ctx, images.leather, w, h);
    ctx.strokeStyle = 'rgba(244,225,190,.75)'; ctx.lineWidth = 5; ctx.setLineDash([16, 12]);
    for (const y of [h * 0.5, h * 0.53]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  });
  const geo = new THREE.SphereGeometry(1, 64, 40);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { let y = p.getY(i); if (y < -0.62) y = -0.62 - (y + 0.62) * 0.15; p.setY(i, y); }
  geo.computeVertexNormals(); geo.translate(0, 0.64, 0);
  const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: leather.tex, roughness: 0.7, metalness: 0.05 }));
  body.scale.set(2.3, 1.9, 1.35); body.castShadow = body.receiveShadow = true; g.add(body);
  const brass = new THREE.MeshStandardMaterial({ color: BRASS, metalness: 1, roughness: 0.32 });
  const frame = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.08, 12, 64, Math.PI * 0.62), brass);
  frame.rotation.z = Math.PI * 0.19; frame.position.y = 1.05; frame.castShadow = true; g.add(frame);
  const knobs = new THREE.Group(); knobs.position.y = 3.12; g.add(knobs);
  for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), brass); k.position.set(s * 0.17, 0.16, 0); k.castShadow = true; knobs.add(k); }
  const ey = makeEyes({ width: 2.4, lid: '#7A4422', spacing: 0.24 });
  ey.mesh.position.set(0, 1.62, 1.36); g.add(ey.mesh);
  return {
    name: 'wallet', group: g, eyes: ey, body, knobs,
    pose({ x = 0, y = 0, z = 0, rotY = 0, squash = 1, lean = 0, knob = 0 } = {}) {
      g.position.set(x, y, z); g.rotation.set(0, rotY, lean); g.scale.set(1 / Math.sqrt(squash), squash, 1); knobs.rotation.z = knob;
    },
  };
}

// ---------- the reminder: a brass desk bell, mostly silent ----------
export function makeBell() {
  const g = new THREE.Group(); g.name = 'bell';
  const brass = new THREE.MeshStandardMaterial({ color: '#C7A869', metalness: 1, roughness: 0.24 });
  const wood = new THREE.MeshStandardMaterial({ color: '#2B1D16', roughness: 0.6 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.32, 48), wood); base.position.y = 0.16; g.add(base);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), brass); dome.position.y = 0.32; g.add(dome);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 12), brass); stem.position.y = 1.36; g.add(stem);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 12), brass); knob.position.y = 1.56; g.add(knob);
  const glowMat = new THREE.MeshStandardMaterial({ color: '#1E2B27', emissive: new THREE.Color(TEAL), emissiveIntensity: 0.15, roughness: 0.5 });
  const glow = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 10, 64), glowMat); glow.rotation.x = Math.PI / 2; glow.position.y = 0.33; g.add(glow);
  const light = new THREE.PointLight(new THREE.Color('#7FC4B2'), 0, 9, 2); light.position.y = 0.9; g.add(light);
  // dust: it has not rung in a long time
  const dustTex = canvasTex(256, 256, (ctx, w, h) => { const r = rand(7); for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(205,196,180,${0.25 + r() * 0.5})`; ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } });
  const dust = new THREE.Mesh(new THREE.SphereGeometry(0.94, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: dustTex.tex, transparent: true, roughness: 1, depthWrite: false }));
  dust.position.y = 0.32; g.add(dust);
  const web = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0.1, 1.5, 0), new THREE.Vector3(1.9, 0, 0.6), new THREE.Vector3(0.1, 1.5, 0), new THREE.Vector3(1.7, 0, -0.5),
    new THREE.Vector3(0.6, 1.05, 0.2), new THREE.Vector3(1.75, 0.15, 0.1), new THREE.Vector3(0.95, 0.65, 0.3), new THREE.Vector3(1.8, 0.05, -0.1)]),
  new THREE.LineBasicMaterial({ color: '#E8E1D2', transparent: true, opacity: 0.55 }));
  g.add(web);
  const puff = makeParticles(60, '#D8CDBA');
  puff.points.position.y = 0.8; g.add(puff.points);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  dust.castShadow = false;
  return {
    name: 'bell', group: g,
    pose({ x = 0, z = 0, press = 0, ring = 0, dusty = 1, burst = -1, rotY = 0 } = {}) {
      g.position.set(x, 0, z); g.rotation.y = rotY;
      stem.position.y = 1.36 - press * 0.16; knob.position.y = 1.56 - press * 0.16;
      dome.scale.setScalar(1 + Math.sin(ring * 60) * 0.012 * ring);
      glowMat.emissiveIntensity = 0.15 + ring * 3.2; light.intensity = ring * 40;
      dust.material.opacity = dusty; web.material.opacity = 0.55 * dusty;
      puff.set(burst);
    },
  };
}

// Little bursts (dust, paper flecks): positions are a pure function of the burst's progress.
export function makeParticles(n, color) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size: 0.09, transparent: true, opacity: 0, depthWrite: false });
  const points = new THREE.Points(geo, mat); const r = rand(n * 17);
  const v = Array.from({ length: n }, () => [(r() - 0.5) * 3, 1 + r() * 2.2, (r() - 0.5) * 3]);
  return { points, set(p) {
    if (p < 0 || p > 1) { mat.opacity = 0; return; }
    for (let i = 0; i < n; i++) { pos[i * 3] = v[i][0] * p * 1.2; pos[i * 3 + 1] = v[i][1] * p - 2.4 * p * p; pos[i * 3 + 2] = v[i][2] * p * 1.2; }
    geo.attributes.position.needsUpdate = true; mat.opacity = 0.9 * (1 - p);
  } };
}

// ---------- the ledger: the committee's minutes, written live ----------
export function makeLedger() {
  const g = new THREE.Group(); g.name = 'ledger';
  const cover = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 7.8), new THREE.MeshStandardMaterial({ map: texFromImage(images.leather, [1.5, 1]), color: '#6A3A22', roughness: 0.75 }));
  cover.position.y = 0.11; cover.receiveShadow = true; cover.castShadow = true; g.add(cover);
  const st = { lines: [], stamps: [] };
  const pages = [];
  for (const side of [-1, 1]) {
    const ct = canvasTex(900, 1240, (ctx, w, h) => drawPage(ctx, w, h, side, st));
    const geo = new THREE.PlaneGeometry(5.5, 7.5, 24, 1); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); const u = side < 0 ? (x + 2.75) / 5.5 : 1 - (x + 2.75) / 5.5; p.setZ(i, Math.sin(Math.pow(u, 3) * Math.PI / 2) * 0.35); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.95 }));
    m.rotation.x = -Math.PI / 2; m.position.set(side * 2.8, 0.24, 0); m.receiveShadow = true; g.add(m); pages.push(ct);
  }
  return { name: 'ledger', group: g, st, update() { for (const p of pages) p.redraw(); },
    // where a point on the table lands on a page, in that page's canvas pixels (for an imprint)
    pageAt(x, z) { g.updateMatrixWorld(true); const v = g.worldToLocal(new THREE.Vector3(x, 0, z)); const side = v.x < 0 ? -1 : 1;
      return { side, x: ((v.x - side * 2.8 + 2.75) / 5.5) * 900, y: ((v.z + 3.75) / 7.5) * 1240 }; } };
}
function drawPage(ctx, w, h, side, st) {
  ground(ctx, images.ledger, w, h);
  ctx.strokeStyle = 'rgba(82,125,115,.45)'; ctx.lineWidth = 2;
  for (let y = 150; y < h - 40; y += 78) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w - 40, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(168,50,43,.5)'; ctx.beginPath(); ctx.moveTo(w - 230, 60); ctx.lineTo(w - 230, h - 40); ctx.stroke();
  if (side < 0) inkText(ctx, 'MINUTES', w / 2, 84, { size: 54, spacing: 10, alpha: 0.8 });
  else inkText(ctx, 'RENEWALS', w / 2, 84, { size: 54, spacing: 10, alpha: 0.8 });
  for (const l of st.lines.filter((l) => l.side === side)) {
    const y = 150 + 78 * l.row - 26, shown = Math.round(l.text.length * clamp(l.p ?? 1));
    inkText(ctx, l.text.slice(0, shown), 70, y, { size: 44, weight: 400, align: 'left', alpha: 0.88, rot: -0.008 });
    if (l.amount && (l.p ?? 1) >= 1) inkText(ctx, l.amount, w - 70, y, { size: 44, weight: 700, align: 'right', alpha: 0.9 });
  }
  for (const s of st.stamps.filter((s) => s.side === side)) {
    if ((s.p ?? 1) <= 0) continue;
    ctx.save(); const k = 1 + (1 - clamp(s.p ?? 1)) * 0.6; ctx.translate(s.x, s.y); ctx.scale(k, k); ctx.globalAlpha = clamp((s.p ?? 1) * 1.4);
    stamp(ctx, s.text, 0, 0, { size: s.size || 46, rot: s.rot ?? -0.1, sub: s.sub || '' }); ctx.restore();
  }
}

// ---------- the desk calendar: DAY n, flipping over the top ----------
export function makeCalendar() {
  const g = new THREE.Group(); g.name = 'calendar';
  const wood = new THREE.MeshStandardMaterial({ map: texFromImage(images.walnut, [0.5, 0.5]), roughness: 0.6 });
  const easel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.2, 0.14), wood); easel.position.set(0, 2.05, -0.55); easel.rotation.x = -0.32; easel.castShadow = true; g.add(easel);
  const pageTex = (n) => canvasTex(512, 600, (ctx, w, h) => {
    ground(ctx, images.paper, w, h); ctx.fillStyle = RED; ctx.globalAlpha = 0.9; ctx.fillRect(0, 0, w, 110); ctx.globalAlpha = 1;
    inkText(ctx, 'DAY', w / 2, 58, { size: 62, color: PAPER, spacing: 14 });
    inkText(ctx, String(n), w / 2, 350, { size: 330, alpha: 0.9 });
  });
  const texs = Array.from({ length: 8 }, (_, i) => pageTex(i)); // 0 is never shown
  const hinge = new THREE.Group(); hinge.position.set(0, 4.05, -0.12); hinge.rotation.x = -0.3; g.add(hinge);
  const mk = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.6), new THREE.MeshStandardMaterial({ map: texs[1].tex, roughness: 0.95, side: THREE.DoubleSide })); m.position.y = -1.8; m.castShadow = true; return m; };
  const under = mk(), flip = new THREE.Group(), top = mk(); flip.add(top); hinge.add(under); hinge.add(flip); under.position.z = -0.01;
  for (const sx of [-0.8, 0.8]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 24), new THREE.MeshStandardMaterial({ color: '#2a2a2a', metalness: 0.8, roughness: 0.35 })); ring.position.set(sx, 0, 0); ring.rotation.y = Math.PI / 2; hinge.add(ring); }
  return { name: 'calendar', group: g,
    pose({ x = 0, z = 0, rotY = 0, day = 1, p = 0 } = {}) { // p: how far page `day` has flipped away to show day + 1
      g.position.set(x, 0, z); g.rotation.y = rotY;
      top.material.map = texs[clamp(day, 1, 7)].tex; under.material.map = texs[clamp(day + (p > 0 ? 1 : 0), 1, 7)].tex;
      top.material.needsUpdate = under.material.needsUpdate = true;
      flip.rotation.x = -easeIn(clamp(p)) * Math.PI * 0.95; flip.visible = p < 0.98;
    } };
}

// ---------- props ----------
const walnutMat = () => new THREE.MeshStandardMaterial({ map: texFromImage(images.walnut, [0.25, 0.25]), roughness: 0.55 });
export function makeChair(tagText) {
  const g = new THREE.Group(); g.name = 'chair'; const m = walnutMat();
  const add = (geo, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(2.1, 0.2, 2.0), 0, 1.5, 0);
  for (const [x, z] of [[-0.9, -0.85], [0.9, -0.85], [-0.9, 0.85], [0.9, 0.85]]) add(new THREE.CylinderGeometry(0.08, 0.07, 1.5, 10), x, 0.75, z);
  for (const x of [-0.9, 0.9]) add(new THREE.CylinderGeometry(0.08, 0.08, 2.0, 10), x, 2.5, -0.9);
  add(new THREE.BoxGeometry(2.0, 0.42, 0.12), 0, 3.3, -0.9); add(new THREE.BoxGeometry(2.0, 0.16, 0.1), 0, 2.45, -0.9);
  if (tagText) {
    const tag = canvasTex(320, 160, (ctx, w, h) => { ground(ctx, images.paper, w, h); inkText(ctx, tagText, w / 2, h / 2 + 4, { size: 44, spacing: 5, color: RED }); });
    const t = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshStandardMaterial({ map: tag.tex, roughness: 0.95, side: THREE.DoubleSide }));
    t.position.set(0, 2.85, -0.82); t.rotation.z = 0.06; g.add(t);
  }
  return { name: 'chair', group: g, pose({ x = 0, z = 0, rotY = 0, y = 0 } = {}) { g.position.set(x, y, z); g.rotation.y = rotY; } };
}
export function makeCup() {
  const g = new THREE.Group(); const glaze = new THREE.MeshStandardMaterial({ color: '#EFE6D6', roughness: 0.28 });
  const prof = [[0, 0], [0.42, 0], [0.48, 0.08], [0.56, 0.9], [0.52, 0.92], [0.45, 0.2], [0, 0.18]].map(([x, y]) => new THREE.Vector2(x, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), glaze); cup.position.y = 0.08; g.add(cup);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 24, Math.PI * 1.3), glaze); handle.position.set(0.6, 0.55, 0); handle.rotation.z = -Math.PI * 0.65; g.add(handle);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.08, 40), glaze); saucer.position.y = 0.04; g.add(saucer);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshStandardMaterial({ color: '#2B1710', roughness: 0.2 })); coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.88; g.add(coffee);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return { name: 'cup', group: g, pose({ x = 0, z = 0, rotY = 0, y = 0 } = {}) { g.position.set(x, y, z); g.rotation.y = rotY; } };
}
export function makeSuitcase() {
  const g = new THREE.Group(); const hide = new THREE.MeshStandardMaterial({ map: texFromImage(images.leather, [0.4, 0.3]), color: '#8A5233', roughness: 0.7 });
  const brass = new THREE.MeshStandardMaterial({ color: BRASS, metalness: 1, roughness: 0.3 });
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 1.3), hide); bottom.position.y = 0.28; g.add(bottom);
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.55, -0.65); g.add(lidPivot);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 1.3), hide); lid.position.set(0, 0.25, 0.65); lidPivot.add(lid);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 20, Math.PI), brass); handle.position.set(0, 0.5, 1.3); lid.add(handle); handle.position.set(0, 0.25, 0.66); handle.rotation.x = 0;
  for (const x of [-0.6, 0.6]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.05), brass); c.position.set(x, 0.5, 0.66); g.add(c); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return { name: 'suitcase', group: g, pose({ x = 0, z = 0, y = 0, rotY = 0, lid: open = 0, tip = 0 } = {}) { g.position.set(x, y, z); g.rotation.set(0, rotY, tip); lidPivot.rotation.x = -open * 1.9; } };
}
export function makeSlippers() {
  const g = new THREE.Group(); const felt = new THREE.MeshStandardMaterial({ color: BURGUNDY, roughness: 1 });
  for (const x of [-0.28, 0.28]) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 12), felt); s.rotation.x = Math.PI / 2; s.scale.set(1, 1, 0.55); s.position.set(x, 0.1, 0); s.castShadow = true; g.add(s); }
  return g;
}
export function makeToothbrush() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: TEAL, roughness: 0.4 });
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 10), m); h.rotation.z = Math.PI / 2; h.position.y = 0.06; g.add(h);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.1), new THREE.MeshStandardMaterial({ color: '#F4F1EA', roughness: 0.9 })); b.position.set(0.5, 0.16, 0); g.add(b);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
export function makePortrait(drawFace) { // a framed photo of the trial, because of course
  const g = new THREE.Group(); const fr = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.25, 0.12), new THREE.MeshStandardMaterial({ color: BRASS, metalness: 0.9, roughness: 0.35 }));
  fr.position.y = 0.62; g.add(fr);
  const pic = canvasTex(256, 320, (ctx, w, h) => { ctx.fillStyle = '#E9DCC0'; ctx.fillRect(0, 0, w, h); drawFace(ctx, w, h); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.05), new THREE.MeshStandardMaterial({ map: pic.tex, roughness: 0.6 })); p.position.set(0, 0.62, 0.065); g.add(p);
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.05), fr.material); leg.position.set(0, 0.45, -0.25); leg.rotation.x = 0.4; g.add(leg);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
export function makeCoins(n, seed) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: BRASS, metalness: 1, roughness: 0.35 }); const r = rand(seed);
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 28), m); c.position.set((r() - 0.5) * 1.6, 0.035 + i * 0.07 * (r() > 0.5 ? 1 : 0), (r() - 0.5) * 1.2); c.castShadow = c.receiveShadow = true; g.add(c); }
  return g;
}

// ---------- set, light, lens ----------
const GRADE = {
  uniforms: { tDiffuse: { value: null }, seed: { value: 0 }, vignette: { value: 0.42 }, grain: { value: 0.045 }, dim: { value: 0 }, flicker: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float seed, vignette, grain, dim, flicker; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed * 17.13) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(.299,.587,.114));
      c = mix(c, c * vec3(0.92, 1.02, 1.02), (1.0 - l) * 0.35);   // teal in the shadows
      c = mix(c, c * vec3(1.05, 1.0, 0.9), l * 0.3);                // brass in the highlights
      vec2 d = vUv - 0.5; d.x *= 0.62; c *= 1.0 - vignette * smoothstep(0.18, 0.72, length(d));
      c += (h(vUv * vec2(1080.0, 1920.0)) - 0.5) * grain;
      c *= (1.0 + flicker) * (1.0 - dim);
      gl_FragColor = vec4(c, 1.0);
    }`,
};
export function createWorld(canvasParent) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  canvasParent.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(INK);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.3, 500);
  // the practical lamp, top left, warm; a cool teal rim; a low warm fill
  const key = new THREE.SpotLight('#FFC98A', 5.5, 0, 0.6, 0.75, 0); key.position.set(-14, 22, -2); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.camera.near = 5; key.shadow.camera.far = 80;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#8FCFBF', 0.9); rim.position.set(12, 9, -16); scene.add(rim);
  const fill = new THREE.HemisphereLight('#FFE3C4', '#2A1A12', 0.55); scene.add(fill);
  // the table and the room behind it (the generated plate, unlit, far back and soft)
  const tableMat = new THREE.MeshStandardMaterial({ map: texFromImage(images.walnut, [1.6, 2.4]), roughness: 0.48 });
  const side = new THREE.MeshStandardMaterial({ color: '#2A1D16', roughness: 0.7 });
  const table = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 30), [side, side, tableMat, side, side, side]); table.position.set(0, -0.6, -4); table.receiveShadow = true; scene.add(table);
  const plateTex = texFromImage(images.backdrop); plateTex.wrapS = plateTex.wrapT = THREE.ClampToEdgeWrapping;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(64, 64 * images.backdrop.height / images.backdrop.width), new THREE.MeshBasicMaterial({ map: plateTex, toneMapped: false, color: '#B8B0A6' }));
  plate.position.set(0, 14, -70); scene.add(plate);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 20, aperture: 0.0012, maxblur: 0.012 }); composer.addPass(bokeh);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GRADE); composer.addPass(grade);
  return {
    renderer, scene, camera, key, rim, fill, plate, table, composer, bokeh, grade,
    shoot({ pos, look, fov = 30, focus, aperture = 0.0012, roll = 0 }) {
      camera.fov = fov; camera.position.set(...pos); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(...look); camera.updateProjectionMatrix();
      const f = focus ?? camera.position.distanceTo(new THREE.Vector3(...look));
      bokeh.uniforms.focus.value = f; bokeh.uniforms.aperture.value = aperture;
    },
    render(frame, { dim = 0 } = {}) {
      grade.uniforms.seed.value = frame % 97; grade.uniforms.dim.value = dim;
      grade.uniforms.flicker.value = boil(3, frame, 0.012);
      composer.render();
    },
  };
}
