import { el, mount, range, settings, suggest } from './kit';

mount(
  `<div class="stack">
  <h1 id="title"></h1>
  <div class="row"><strong id="state" role="status"></strong>
    <div><button id="pause">Pause</button> <button id="restart">Restart</button></div>
  </div>
  <div class="space">
    <canvas id="sky" width="1280" height="640" role="img" aria-label="Planet around a fixed sun. The dotted line predicts its path."></canvas>
  </div>
  <div class="controls">
    ${range('mass', 'Sun mass', 40, 180, settings.mass, 5)}
    ${range('speed', 'Launch speed', 40, 180, settings.speed, 5)}
  </div>
  <p>Keep the planet in orbit. Change a slider to relaunch. The dots show where it will go.</p>
  <div class="row presets"><button id="circle">Circle</button><button id="ellipse">Ellipse</button><button id="escape">Escape</button></div>
</div>`,
  `
:root { background:#091126;color:#f5f8ff;--accent:#92cfff }
.space{position:relative;overflow:hidden;border-radius:16px;background:radial-gradient(ellipse at 60% 130%,#183471,#070c20 70%)}
canvas { width:100% }
button { color:inherit;background:#182544;border-color:#364964;min-height:40px;padding:8px 13px }
#state{color:#b8e3ff}
.stack{gap:12px}
@media(min-width:600px) and (max-height:600px){#app{padding:18px 26px}}
.controls{display:grid;grid-template-columns:1fr 1fr;gap:24px}
p{font-size:14px;color:#becfe9}
.presets button {flex:1}
@media (max-width:460px){.controls{grid-template-columns:1fr;gap:12px}.presets{gap:6px}button{padding-inline:10px}#state{font-size:14px}}
`,
);

const canvas = el<HTMLCanvasElement>('sky');
const ctx = canvas.getContext('2d')!;
ctx.scale(2, 2);
const stars = Array.from({ length: 240 }, () => [
  Math.random() * 640,
  Math.random() * 320,
  Math.random() * 1.25,
]);
const mass = el<HTMLInputElement>('mass'),
  speed = el<HTMLInputElement>('speed');
const pause = el<HTMLButtonElement>('pause');
const dt = 1 / 120;
let mu = 1,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let animation = 0,
  last = 0,
  remainder = 0;
const start = () => ({ x: 1, y: 0, vx: 0, vy: -speed.valueAsNumber / 100 });
type Body = ReturnType<typeof start>;
let planet = start();

// Inverse-square gravity, in units where a circular orbit at r=1 has v=1
// for the default mass. Velocity Verlet keeps orbital energy nearly constant.
function step(b: Body) {
  function kick() {
    const k = (-mu * dt) / (2 * Math.hypot(b.x, b.y) ** 3);
    b.vx += k * b.x;
    b.vy += k * b.y;
  }
  kick();
  b.x += dt * b.vx;
  b.y += dt * b.vy;
  kick();
  if (Math.hypot(b.x, b.y) < 0.21) return 'Collision';
  if (Math.abs(b.x) > 3.1 || Math.abs(b.y) > 1.55) return 'Out of view';
  return '';
}

const trail: [number, number][] = [];
let path: Path2D;
const px = (x: number) => 320 + x * 104,
  py = (y: number) => 160 + y * 104;

function glow(x: number, y: number, r: number, colors: string[]) {
  const gradient = ctx.createRadialGradient(x - r * 0.1, y - r * 0.1, 0, x, y, r);
  colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function draw() {
  ctx.clearRect(0, 0, 640, 320);
  ctx.fillStyle = '#bad6ff99';
  for (const [x, y, r] of stars) ctx.fillRect(x, y, r, r);
  ctx.setLineDash([3, 5]);
  ctx.strokeStyle = '#c2d6fc99';
  ctx.lineWidth = 1.2;
  ctx.stroke(path);
  ctx.setLineDash([]);
  glow(320, 160, 79, ['#fff2a1', '#ff833141', '#ff610000']);
  glow(320, 160, 17, ['#fffde3', '#ffcf69', '#ff8931']);
  ctx.beginPath();
  ctx.lineWidth = 2.2;
  for (const [x, y] of trail) ctx.lineTo(x, y);
  ctx.strokeStyle = '#61c7ff';
  ctx.stroke();
  const x = px(planet.x),
    y = py(planet.y);
  glow(x, y, 20, ['#55cdff', '#2f87fe00']);
  glow(x, y, 8, ['#fcffff', '#5ccaff', '#1066d4']);
}

function frame(now: number) {
  remainder += Math.min((now - last) / 1000, 0.05);
  last = now;
  while (remainder >= dt) {
    remainder -= dt;
    const end = step(planet);
    trail.push([px(planet.x), py(planet.y)]);
    if (trail.length > 170) trail.shift();
    if (end) {
      draw();
      el('state').textContent = end;
      pause.disabled = true;
      pause.textContent = 'Stopped';
      return;
    }
  }
  draw();
  animation = requestAnimationFrame(frame);
}

function run() {
  cancelAnimationFrame(animation);
  last = performance.now();
  pause.textContent = paused ? 'Play' : 'Pause';
  if (!paused) animation = requestAnimationFrame(frame);
}

function restart() {
  mu = mass.valueAsNumber / 100;
  const v = speed.valueAsNumber / 100;
  planet = start();
  trail.length = 0;
  remainder = 0;
  pause.disabled = false;
  path = new Path2D();
  const ghost = start();
  const ratio = (v * v) / mu;
  const period = ratio >= 2 ? Infinity : (2 * Math.PI) / Math.sqrt(mu * (2 - ratio) ** 3);
  let orbit = ratio >= 2 ? 'Escape' : Math.abs(ratio - 1) < 0.01 ? 'Circular' : 'Elliptical';
  for (let t = 0; t < Math.min(period, 20); t += dt) {
    path.lineTo(px(ghost.x), py(ghost.y));
    const end = step(ghost);
    if (end === 'Collision') orbit = 'Collision';
    if (end) break;
  }
  el('massValue').textContent = mu.toFixed(2) + '×';
  el('speedValue').textContent = v.toFixed(2) + '×';
  el('state').textContent = orbit;
  suggest(
    `${orbit} path in ${el('title').textContent} with ${mu.toFixed(2)}× sun mass and ${v.toFixed(2)}× launch speed.`,
    { mass: mass.valueAsNumber, speed: speed.valueAsNumber },
  );
  draw();
  run();
}
pause.onclick = () => {
  paused = !paused;
  run();
};
for (const [id, value] of [
  ['circle', 100],
  ['ellipse', 85],
  ['escape', 155],
] as const) {
  el(id).onclick = () => {
    mass.value = '100';
    speed.value = String(value);
    restart();
  };
}
el('restart').onclick = restart;
mass.oninput = speed.oninput = restart;
restart();
