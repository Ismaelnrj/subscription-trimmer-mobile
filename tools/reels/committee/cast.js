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
export function streamerFace(ctx, w, h) {
  ground(ctx, images.burgundy, w, h);
  ctx.strokeStyle = 'rgba(217,192,139,.85)'; ctx.lineWidth = 4; ctx.strokeRect(18, 18, w - 36, h - 36); ctx.lineWidth = 2; ctx.strokeRect(30, 30, w - 60, h - 60);
  inkText(ctx, 'ADMIT', w / 2, 96, { size: 74, color: '#E3CC98', spacing: 10 });
  inkText(ctx, 'ONE', w / 2, 168, { size: 74, color: '#E3CC98', spacing: 10 });
  dots(ctx, h * 0.8, w, 'rgba(23,29,27,.45)');
  inkText(ctx, 'SEASON 2', w / 2, h * 0.86, { size: 44, color: '#E3CC98', spacing: 8 });
  inkText(ctx, 'NEXT EPISODE IN 5', w / 2, h * 0.915, { size: 24, color: '#E3CC98', spacing: 4, alpha: 0.75, weight: 400 });
}
export const makeStreamer = () => makeCard({ name: 'streamer', w: 1.9, h: 4.6, face: streamerFace, back: cardTex('burgundy'), edge: '#5E1F28',
  eyes: { y: 0.64, lid: '#6A2430', spacing: 0.26, browColor: '#E3CC98' } });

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
