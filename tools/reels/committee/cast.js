// THE RENEWAL COMMITTEE: the cast, built once. An episode only poses them.
// Designs follow README.md ("The cast"). Every word printed on a character is drawn here, so it is
// always legible and always the same. No real brand appears on anyone.
/* eslint-disable import/no-unresolved -- three.js is installed outside the app on purpose (see
   tools/reels/motion/render.js), so the app's lockfile never changes for a video; the page's import
   map resolves it at render time. */
import * as THREE from 'three';
import { images, makeCard, ground, inkText, stamp, roundRect, canvasTex, RED, INK } from './world.js';

const cardTex = (name) => { const t = new THREE.Texture(images[name]); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
const dots = (ctx, y, w, color, r = 6) => { ctx.fillStyle = color; for (let x = 30; x < w - 20; x += 26) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } };

// THE TRIAL: ivory ticket, folded corner, red calendar stamp. Charming, quick, overly polite.
// Under its FREE label the price is printed all along; the fine print shows below it the whole time.
export function trialFace(ctx, w, h) {
  ground(ctx, images.paper, w, h);
  ctx.strokeStyle = RED; ctx.globalAlpha = 0.75; ctx.lineWidth = 5; ctx.strokeRect(16, 16, w - 32, h - 32); ctx.lineWidth = 2; ctx.strokeRect(28, 28, w - 56, h - 56); ctx.globalAlpha = 1;
  inkText(ctx, 'TRIAL', w / 2, 78, { size: 62, color: RED, spacing: 12 });
  dots(ctx, 122, w, 'rgba(23,29,27,.32)');
  inkText(ctx, '€19.99', w / 2, h * 0.565, { size: 118 });
  inkText(ctx, 'PER MONTH', w / 2, h * 0.655, { size: 40, spacing: 8, alpha: 0.85 });
  inkText(ctx, 'renews automatically until cancelled', w / 2, h * 0.745, { size: 21, weight: 400, alpha: 0.75 });
  stamp(ctx, '7', w * 0.3, h * 0.87, { size: 40, sub: 'DAYS', rot: -0.16, alpha: 0.8 });
  // the dog ear, top right
  ctx.fillStyle = 'rgba(60,40,20,.35)'; ctx.beginPath(); ctx.moveTo(w - 74, 0); ctx.lineTo(w, 0); ctx.lineTo(w, 74); ctx.fill();
  ctx.fillStyle = '#F3E9D3'; ctx.beginPath(); ctx.moveTo(w - 74, 0); ctx.lineTo(w - 74, 74); ctx.lineTo(w, 74); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,.4)'; ctx.lineWidth = 2; ctx.stroke();
}
function stickerFace(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#C23A31'); g.addColorStop(1, '#9A2A24');
  ctx.fillStyle = g; roundRect(ctx, 4, 4, w - 8, h - 8, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(244,235,216,.8)'; ctx.lineWidth = 5; roundRect(ctx, 18, 18, w - 36, h - 36, 18); ctx.stroke();
  inkText(ctx, 'FREE', w / 2, h / 2 + 8, { size: 150, color: '#F4EBD8', spacing: 10, alpha: 1 });
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(w * 0.1, 8); ctx.lineTo(w * 0.32, 8); ctx.lineTo(w * 0.18, h - 8); ctx.lineTo(w * -0.04, h - 8); ctx.fill();
}
export function makeTrial() {
  const W = 2.4, H = 4.0, sw = W * 0.86, sh = H * 0.27;
  const st = canvasTex(512, Math.round(512 * sh / sw), stickerFace);
  const mat = new THREE.MeshStandardMaterial({ map: st.tex, roughness: 0.35, side: THREE.DoubleSide });
  const pivot = new THREE.Group(); // hinge at the label's top edge: peeling lifts it from the bottom
  const label = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), mat); label.position.y = -sh / 2; label.castShadow = true; pivot.add(label);
  const c = makeCard({ name: 'trial', w: W, h: H, face: trialFace, back: cardTex('paper'), edge: '#E8DCC2',
    eyes: { y: 0.71, lid: '#E6D7B8', spacing: 0.25 }, attach: [{ obj: pivot, y: 0.57, z: 0.018, ext: H * 0.27 }] }); // label top at 57% of the height: covers price and PER MONTH, not the fine print
  const loose = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), mat); loose.castShadow = true; loose.visible = false;
  c.label = { pivot, mesh: label, loose, w: sw, h: sh };
  return c;
}
// A tiny portrait of the trial for its suitcase (it brought one).
export function trialMini(ctx, w, h) {
  ctx.save(); ctx.translate(w * 0.2, h * 0.12); trialFaceMini(ctx, w * 0.6, h * 0.76); ctx.restore();
}
function trialFaceMini(ctx, w, h) {
  ctx.fillStyle = '#EFE3C9'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.strokeRect(5, 5, w - 10, h - 10);
  for (const s of [-1, 1]) { ctx.fillStyle = '#F4EBD8'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(w / 2 + s * w * 0.2, h * 0.32, w * 0.12, h * 0.1, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(w / 2 + s * w * 0.2, h * 0.33, w * 0.055, 0, 7); ctx.fill(); }
  ctx.fillStyle = RED; roundRect(ctx, w * 0.12, h * 0.55, w * 0.76, h * 0.22, 8); ctx.fill();
  inkText(ctx, 'FREE', w / 2, h * 0.665, { size: w * 0.2, color: '#F4EBD8', alpha: 1 });
}

// THE STREAMER: burgundy cinema ticket, slim, dry and suave. Always one more season.
export function streamerFace(ctx, w, h, season = 'SEASON 2') {
  ground(ctx, images.burgundy, w, h);
  ctx.strokeStyle = 'rgba(217,192,139,.85)'; ctx.lineWidth = 4; ctx.strokeRect(18, 18, w - 36, h - 36); ctx.lineWidth = 2; ctx.strokeRect(30, 30, w - 60, h - 60);
  inkText(ctx, 'ADMIT', w / 2, 96, { size: 74, color: '#E3CC98', spacing: 10 });
  inkText(ctx, 'ONE', w / 2, 168, { size: 74, color: '#E3CC98', spacing: 10 });
  dots(ctx, h * 0.8, w, 'rgba(23,29,27,.45)');
  if (season) inkText(ctx, season, w / 2, h * 0.86, { size: 44, color: '#E3CC98', spacing: 8 });
  inkText(ctx, 'NEXT EPISODE IN 5', w / 2, h * 0.915, { size: 24, color: '#E3CC98', spacing: 4, alpha: 0.75, weight: 400 });
}
// Its two profiles (episode 6): paper tickets in a brass frame on the Streamer's own front. Profile 1, the
// owner's, is asleep; profile 2 is wide awake with popcorn, and named "?" until the room says who it is.
const PROFILE = { name: '?', open: 1, lookX: 0, lookY: 0, puff: -1 };
function profilesFace(ctx, w, h, st = PROFILE) {
  const tw = w / 2 - 12;
  for (const i of [0, 1]) {
    const x = 6 + i * (tw + 12), cx = x + tw / 2, ey = h * 0.42;
    ctx.save(); roundRect(ctx, x, 6, tw, h - 12, 22); ctx.clip();
    ctx.translate(x, 0); ground(ctx, images.paper, tw, h, i ? 'rgba(255,214,150,.18)' : 'rgba(23,29,27,.42)'); ctx.restore();
    ctx.strokeStyle = i ? '#E3CC98' : 'rgba(227,204,152,.55)'; ctx.lineWidth = 7; roundRect(ctx, x, 6, tw, h - 12, 22); ctx.stroke();
    inkText(ctx, `PROFILE ${i + 1}`, cx, 50, { size: 42, spacing: 2, alpha: i ? 0.95 : 0.7 });
    for (const s of [-1, 1]) {
      const ex = cx + s * 54;
      if (!i) { // asleep: two closed lids
        ctx.strokeStyle = INK; ctx.globalAlpha = 0.75; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 34, ey); ctx.quadraticCurveTo(ex, ey + 26, ex + 34, ey); ctx.stroke(); ctx.globalAlpha = 1; continue;
      }
      const ry = Math.max(5, 50 * st.open);
      ctx.beginPath(); ctx.ellipse(ex, ey, 44, ry, 0, 0, 7); ctx.fillStyle = '#FBF5E6'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + st.lookX * 18, ey + st.lookY * 18, 21, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(ex + st.lookX * 18 - 7, ey + st.lookY * 18 - 8, 6, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(ex, ey, 44, ry, 0, 0, 7); ctx.stroke();
    }
    if (!i) { inkText(ctx, 'YOU', cx, h * 0.8, { size: 66, spacing: 6, alpha: 0.75 }); inkText(ctx, 'z', x + tw - 50, h * 0.27, { size: 46, alpha: 0.6, rot: -0.2 }); inkText(ctx, 'z', x + tw - 26, h * 0.2, { size: 32, alpha: 0.5, rot: -0.2 }); continue; }
    inkText(ctx, st.name, x + tw * 0.33, h * 0.8, { size: st.name.length > 2 ? 54 : 92, spacing: 4, color: RED });
    const bx = x + tw * 0.76, by = h * 0.66, bw = 78, bh = h * 0.26; // the popcorn
    ctx.fillStyle = '#F7E7B8'; ctx.strokeStyle = 'rgba(90,60,20,.55)'; ctx.lineWidth = 2.5;
    for (const [dx, dy, r] of [[-26, 0, 17], [0, -8, 20], [26, 0, 17], [-13, -20, 15], [14, -20, 15]]) { ctx.beginPath(); ctx.arc(bx + dx, by + dy, r, 0, 7); ctx.fill(); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#F4EBD8' : RED; ctx.beginPath(); ctx.moveTo(bx - bw / 2 + k * bw / 5, by + 4); ctx.lineTo(bx - bw / 2 + (k + 1) * bw / 5, by + 4);
      ctx.lineTo(bx - bw * 0.38 + (k + 1) * bw * 0.76 / 5, by + bh); ctx.lineTo(bx - bw * 0.38 + k * bw * 0.76 / 5, by + bh); ctx.fill(); }
    if (st.puff >= 0) { const u = st.puff, px = bx + (cx - bx) * u, py = by - 24 + (ey + 66 - by + 24) * u - 26 * 4 * u * (1 - u); // one piece on its way up
      ctx.fillStyle = '#F7E7B8'; ctx.strokeStyle = 'rgba(90,60,20,.7)'; ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fill(); ctx.stroke(); }
  }
}
export function makeStreamer({ profiles = false } = {}) {
  const w = 1.9, h = 4.6, pw = w * 0.88, ph = pw * 0.72, attach = [];
  let ct = null; const st = { ...PROFILE };
  if (profiles) { // no SEASON 2 under them: the words would show through the subtitle that says season three
    ct = canvasTex(620, Math.round(620 * 0.72), (ctx, a, b) => profilesFace(ctx, a, b, st));
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: ct.tex, transparent: true, roughness: 0.85 }));
    attach.push({ obj: mesh, y: 0.385, z: 0.016, ext: ph / 2 });
  }
  const c = makeCard({ name: 'streamer', w, h, face: (ctx, a, b) => streamerFace(ctx, a, b, profiles ? '' : undefined), back: cardTex('burgundy'), edge: '#5E1F28',
    eyes: { y: 0.64, lid: '#6A2430', spacing: 0.26, browColor: '#E3CC98' }, attach });
  if (profiles) c.profiles = { set(o) { Object.assign(st, PROFILE, o); ct.redraw(); } };
  return c;
}

// THE GYM: unused charcoal membership card, yellow stripe, stooped and weary. Has not seen the owner in months.
export function gymFace(ctx, w, h, last = 'LAST VISIT: MARCH') { // episode 4 passes January: the resolution got it visited
  ground(ctx, images.charcoal, w, h, 'rgba(0,0,0,.08)');
  ctx.fillStyle = '#E2B53A'; ctx.fillRect(0, h * 0.66, w, h * 0.12);
  inkText(ctx, 'MEMBER', 40, 70, { size: 40, color: '#C9CCCF', spacing: 9, align: 'left', alpha: 0.85 });
  inkText(ctx, 'No. 0007', w - 40, h * 0.9, { size: 34, color: '#C9CCCF', spacing: 4, align: 'right', alpha: 0.75 });
  inkText(ctx, last, 40, h * 0.9, { size: 22, color: '#C9CCCF', spacing: 2, align: 'left', alpha: 0.6, weight: 400 });
}
// THE ANNUAL: a gilt edged ivory card, formal and a little faded. Minuted "Absent: see you next year"
// since episode 1; in episode 5 it walks in and nobody remembers it. Its price is printed once a year.
const GILT = '#A9833A';
export function annualFace(ctx, w, h) {
  ground(ctx, images.paper, w, h, 'rgba(120,90,40,.07)');
  ctx.strokeStyle = GILT; ctx.lineWidth = 10; ctx.strokeRect(12, 12, w - 24, h - 24); ctx.lineWidth = 2.5; ctx.strokeRect(32, 32, w - 64, h - 64);
  inkText(ctx, 'ANNUAL', w / 2, 96, { size: 66, color: GILT, spacing: 12, alpha: 0.95 });
  inkText(ctx, 'MEMBERSHIP', w / 2, 144, { size: 26, color: GILT, spacing: 8, alpha: 0.85, weight: 400 });
  inkText(ctx, '€89.99', w / 2, h * 0.8, { size: 72 });
  inkText(ctx, 'ONCE A YEAR · RENEWS 9 JAN', w / 2, h * 0.875, { size: 21, spacing: 3, alpha: 0.75, weight: 400 });
}
export const makeAnnual = () => makeCard({ name: 'annual', w: 2.6, h: 3.6, face: annualFace, back: cardTex('paper'), edge: '#C9A45A',
  eyes: { y: 0.6, lid: '#E6D7B8', spacing: 0.25, browColor: '#8A6A2E' } });
export const makeGym = (last) => makeCard({ name: 'gym', w: 3.0, h: 3.4, face: (ctx, w, h) => gymFace(ctx, w, h, last), back: cardTex('charcoal'), edge: '#2B2E31',
  eyes: { y: 0.6, lid: '#3B3F43', spacing: 0.25, bags: true, browColor: '#C9CCCF' } });
