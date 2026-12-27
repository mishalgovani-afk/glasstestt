// Procedural stand-ins for every art slot, painted on a canvas: fake propaganda, so the world is never blank.
// A real image in art/manifest.json replaces these.
const INK = '#1a0b2e';
const POSTERS = {
  'poster-1': ['#ff2f7d', '#ffe14a', 'SLEEP IS', 'THEFT', 'eye'],
  'poster-2': ['#b8ff2e', '#5a1bd1', 'YOU ARE A', 'RESOURCE', 'hand'],
  'poster-3': ['#ff7a18', '#fff4d6', 'SMILE.', "IT'S MANDATORY", 'mouth'],
  'poster-4': ['#38e0c8', '#ff2f7d', 'THERE IS NO I IN', 'PAYROLL', 'line'],
  'poster-air': ['#e8f8ff', '#ff5ab0', 'BREATHE+', 'FIRST BREATH FREE', 'can'],
};
export function paintSlot(slot, info = {}) {
  const w = Math.min(info.w || 512, 768), h = Math.min(info.h || 704, 1024);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (slot === 'floor-panel') return floorPanel(c, x, w, h);
  const [bg, fg, a, b, icon] = POSTERS[slot] || ['#ffcf3a', INK, 'OMNIGORGE', slot.toUpperCase().slice(0, 14), 'eye'];
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.save(); x.translate(w / 2, h * 0.42); // sunburst
  for (let i = 0; i < 18; i++) { x.rotate((Math.PI * 2) / 18); x.fillStyle = i % 2 ? 'rgba(255,255,255,.18)' : 'rgba(26,11,46,.08)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(h, -h * 0.17); x.lineTo(h, h * 0.17); x.fill(); }
  x.scale(w / 512, w / 512); x.lineWidth = 14; x.strokeStyle = INK; x.fillStyle = fg; x.lineJoin = x.lineCap = 'round'; ICON[icon](x); x.restore();
  x.textAlign = 'center'; x.fillStyle = INK;
  fit(x, a, w / 2, h * 0.79, w * 0.8, h * 0.07); fit(x, b, w / 2, h * 0.91, w * 0.86, h * 0.13);
  for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '20,5,30'},${Math.random() * 0.1})`; x.fillRect(Math.random() * w, Math.random() * h, Math.random() * 5, 1.5); }
  return c;
}
function fit(x, t, cx, y, max, size) { x.font = `900 ${size}px "Arial Black", Impact, sans-serif`; const k = Math.min(1, max / x.measureText(t).width); x.font = `900 ${size * k}px "Arial Black", Impact, sans-serif`; x.fillText(t, cx, y); }
const shape = (x, f) => { x.beginPath(); f(); x.fill(); x.stroke(); };
const ICON = {
  eye(x) { shape(x, () => { x.moveTo(-170, 0); x.quadraticCurveTo(0, -170, 170, 0); x.quadraticCurveTo(0, 170, -170, 0); }); x.fillStyle = '#fff'; shape(x, () => x.arc(0, 0, 66, 0, 7)); x.fillStyle = INK; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.fill(); },
  hand(x) { shape(x, () => { x.moveTo(-90, 140); x.lineTo(-100, -20); x.quadraticCurveTo(-100, -60, -60, -50); x.lineTo(-52, -130); x.quadraticCurveTo(-30, -165, -10, -130); x.lineTo(0, -145); x.quadraticCurveTo(25, -175, 42, -140); x.lineTo(50, -110); x.quadraticCurveTo(80, -140, 92, -100); x.lineTo(95, 60); x.lineTo(70, 140); x.closePath(); }); },
  mouth(x) { shape(x, () => { x.moveTo(-170, -60); x.quadraticCurveTo(0, 0, 170, -60); x.quadraticCurveTo(120, 140, 0, 140); x.quadraticCurveTo(-120, 140, -170, -60); }); x.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) shape(x, () => x.rect(i * 40 - 20, -38 + Math.abs(i) * -6, 40, 52)); },
  line(x) { x.lineWidth = 34; x.beginPath(); x.moveTo(-170, 110); x.lineTo(-80, 20); x.lineTo(-10, 70); x.lineTo(150, -120); x.stroke(); shape(x, () => { x.moveTo(175, -150); x.lineTo(95, -120); x.lineTo(155, -60); x.closePath(); }); },
  can(x) { shape(x, () => x.roundRect(-75, -90, 150, 250, 24)); shape(x, () => x.roundRect(-40, -140, 80, 50, 12)); x.fillStyle = '#fff'; shape(x, () => x.arc(0, 30, 44, 0, 7)); },
};
function floorPanel(c, x, w, h) {
  x.fillStyle = '#b98a34'; x.fillRect(0, 0, w, h); const cols = 4, rows = 9;
  for (let i = 0; i < cols * rows; i++) { const n = cols * rows - i - 8, cx = (0.5 + (i % cols)) * (w / cols), cy = (0.5 + Math.floor(i / cols)) * (h / rows), r = Math.min(w / cols, h / rows) * 0.36;
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = i === cols * rows - 1 ? '#c8ff3a' : '#f6ecd2'; x.fill(); x.lineWidth = r * 0.16; x.strokeStyle = '#4a2b0a'; x.stroke();
    x.fillStyle = INK; x.font = `800 ${r}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n <= 0 ? `B${1 - n}` : n, cx, cy); }
  return c;
}
