import { el, mount, settings, suggest, title } from './kit';
import { landscape, runner, gem } from '../pixel-art';

mount(
  `<div class="stack">
  <h1 id="title"></h1>
  <div class="row"><strong>Gems collected</strong><b id="score">0 / 12</b></div>
  <div class="arena">
    <canvas id="game" width="320" height="160" role="img" aria-label="Orange kitten jumping over crystal spikes to collect gold gems"></canvas>
    <div id="notice" role="status">Ready to run?</div>
  </div>
  <div class="row">
    <button class="primary" id="jump">Start run</button>
    <button id="pause" disabled>Pause</button>
    <button id="reset">Reset</button>
  </div>
  <p>Jump over the crystals and grab all 12 gems. Tap the scene or press Space to jump.</p>
  <small class="muted" id="rules"></small>
</div>`,
  `
:root{background:#fffaef;--accent:#6042b3}
h1,#score{color:#402871}
#score{white-space:nowrap}
.arena{position:relative;cursor:pointer;touch-action:manipulation;user-select:none;overflow:hidden;border-radius:16px}
canvas{width:100%;image-rendering:pixelated}
#notice{position:absolute;top:24%;left:50%;transform:translate(-50%,-50%);color:white;background:#211541eb;font-weight:750;border-radius:12px;padding:8px 14px;text-align:center;white-space:nowrap;font-size:clamp(14px,3vw,19px)}
#jump{flex:1}
button{padding-inline:12px;user-select:none}
p{font-size:15px}
.row{gap:7px}
`,
);

const canvas = el<HTMLCanvasElement>('game'),
  c = canvas.getContext('2d')!;
const jump = el<HTMLButtonElement>('jump'),
  pause = el<HTMLButtonElement>('pause'),
  notice = el('notice');
const speed = settings.pace,
  gravity = (420 * settings.gravity) / 100;
el('rules').textContent = `Speed ${speed} px/s · Gravity ${settings.gravity}% · Remix to change the rules.`;
// Even at maximum speed and minimum gravity there must be time to
// land and jump again. Allow a short reaction window at the fastest pace.
const spacing = Math.max(192, Math.ceil(speed * (2 * Math.sqrt((2 * 46) / gravity) + 0.18)) + 20);
const obstacles = Array.from({ length: 12 }, (_, i) => ({ x: 234 + i * spacing + (i % 3) * 10, got: false }));
let distance = 0,
  height = 0,
  velocity = 0,
  last = 0,
  raf = 0,
  score = 0;
let state: 'ready' | 'playing' | 'paused' | 'over' = 'ready';
function draw() {
  landscape(c, settings.scene, distance);
  for (const item of obstacles) {
    const x = Math.round(item.x - distance);
    if (x < -12 || x > 335) continue;
    for (let i = 0; i < 15; i++) {
      const r = Math.floor(i * 0.55);
      c.fillStyle = '#332346';
      c.fillRect(x - r, 121 + i, r * 2 + 1, 1);
      if (r > 0) {
        c.fillStyle = '#f6b3ff';
        c.fillRect(x - r + 1, 121 + i, r, 1);
        c.fillStyle = '#9548be';
        c.fillRect(x + 1, 121 + i, r - 1, 1);
      }
    }
    if (!item.got) gem(c, x, 81, 1);
  }
  runner(c, 45, 110 - height, 2, height > 0 ? 1 : Math.round(Math.sin(distance / 5)));
}
function status(text: string, label: string) {
  notice.hidden = !text;
  notice.textContent = text;
  jump.textContent = label;
  pause.disabled = state !== 'playing';
  cancelAnimationFrame(raf);
}
function end(win: boolean) {
  state = 'over';
  status(win ? 'Finished! ' + score + ' / 12' : 'Ouch! ' + score + ' / 12', 'Try again');
  suggest(
    `I collected ${score}/12 gems in ${title} at ${speed} px/s and ${settings.gravity}% gravity. Can you beat it?`,
  );
}
function tick(time: number) {
  let dt = Math.min(0.05, (time - last) / 1000);
  last = time;
  // Bound substeps so neither a spike nor a gem can be skipped on a slow frame.
  while (dt > 0) {
    const t = Math.min(dt, 1 / 120);
    dt -= t;
    distance += t * speed;
    height += velocity * t - 0.5 * gravity * t * t;
    velocity -= gravity * t;
    if (height <= 0) {
      height = 0;
      velocity = 0;
    }
    for (const item of obstacles) {
      const dx = Math.abs(item.x - distance - 63);
      if (dx < 13 && height < 13) {
        draw();
        end(false);
        return;
      }
      if (!item.got && dx < 14 && height > 26 && height < 59) {
        item.got = true;
        el('score').textContent = ++score + ' / 12';
      }
    }
    if (distance > obstacles.at(-1)!.x - 35) {
      draw();
      end(true);
      return;
    }
  }
  draw();
  raf = requestAnimationFrame(tick);
}
function reset() {
  state = 'ready';
  distance = height = velocity = score = 0;
  obstacles.forEach((o) => (o.got = false));
  el('score').textContent = '0 / 12';
  suggest('');
  status('Ready to run?', 'Start run');
  draw();
}
function action() {
  if (state === 'playing') {
    if (height === 0) velocity = Math.sqrt(2 * gravity * 46);
    return;
  }
  if (state === 'over') reset();
  state = 'playing';
  status('', 'Jump');
  last = performance.now();
  raf = requestAnimationFrame(tick);
}
function stop() {
  if (state !== 'playing') return;
  state = 'paused';
  status('Paused', 'Resume');
}
jump.onclick = canvas.onclick = notice.onclick = action;
pause.onclick = stop;
el('reset').onclick = reset;
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target !== pause && e.target !== el('reset')) {
    e.preventDefault();
    if (!e.repeat) action();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
reset();
