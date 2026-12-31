import { el, mount, range, settings, suggest, title } from './kit';

// January CPI-U, all items, US city average, not seasonally adjusted.
// https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm
const january = [
  236.916, 242.839, 247.867, 251.712, 257.971, 261.582, 281.148, 299.17, 308.417, 317.671, 325.252,
];
const base = 2016;
const end = base + january.length - 1;
mount(
  `<div class="stack">
  <h1 id="title"></h1>
  <p class="muted" id="question"></p>
  <div class="row" role="status"><strong id="answer"></strong><span id="percent"></span></div>
  <div class="chart">
    <svg id="plot" viewBox="0 0 548 190" role="img" aria-label="Historical basket price"></svg>
    <div class="row muted"><span>Jan 2016</span><span>Drag to compare</span><span>Jan 2026</span></div>
  </div>
  ${range('dollars', 'Starting amount ($)', 10, 1000, settings.dollars, 10)}
  <div class="years">
    ${range('from', 'From', base, end - 1, settings.from)}
    ${range('to', 'To', base + 1, end, settings.to)}
  </div>
  <small class="muted">U.S. Bureau of Labor Statistics · CPI-U, all items, U.S. city average. January observations, unadjusted. Your own expenses may differ.</small>
</div>`,
  `
:root{--accent:#067855;background:#f4faf7}
.stack{gap:12px}
h1{color:#154b3b}
#answer{font-size:clamp(34px,7vw,50px);letter-spacing:-.05em;line-height:1.05}
#percent{padding:5px 10px;color:#056345;background:#d6f6e8;border-radius:20px;font-weight:650}
.years{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.chart svg{width:100%;max-height:196px;touch-action:pan-y;cursor:ew-resize;user-select:none}
small.muted{font-size:12px}
`,
);

const from = el<HTMLInputElement>('from'),
  to = el<HTMLInputElement>('to');
const dollars = el<HTMLInputElement>('dollars');
const money = (x: number) => x.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

function update() {
  const first = from.valueAsNumber - base,
    last = to.valueAsNumber - base,
    amount = dollars.valueAsNumber;
  const prices = january.map((cpi) => (amount * cpi) / january[first]);
  const change = '+' + ((prices[last] / amount - 1) * 100).toFixed(1) + '%';
  el('fromValue').textContent = from.value;
  el('toValue').textContent = to.value;
  el('dollarsValue').textContent = money(amount);
  el('question').textContent =
    `A ${money(amount)} basket in January ${from.value} would cost this much in January ${to.value}`;
  el('answer').textContent = money(prices[last]);
  el('percent').textContent = change;
  const points = prices.map((p, i) => [
    12 + i * 52,
    143 - (103 * (p - prices[0])) / (prices.at(-1)! - prices[0]),
  ]);
  const start = points[first],
    finish = points[last],
    active = points.slice(first, last + 1);
  const valueLabel = (point: number[], text: string, above: boolean) => {
    const x = Math.max(63, Math.min(point[0], 485));
    return `<text x="${x}" y="${point[1] + (above ? -14 : 29)}" fill="#075544" text-anchor="middle" font-weight="650" font-size="18">${text}</text>`;
  };
  el('plot').innerHTML = `
    <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4bcda0" stop-opacity=".48"/><stop offset="1" stop-color="#4bcda0" stop-opacity=".04"/></linearGradient></defs>
    ${[22, 68, 114, 160].map((y) => `<path stroke="#d3e6dc" d="M12 ${y}h520"/>`).join('')}
    <polyline stroke="#a9c5b9" stroke-width="3" fill="none" points="${points.join(' ')}"/>
    <path d="M${start[0]} 160 L${active.join(' ')} L${finish[0]} 160 Z" fill="url(#fill)"/>
    <polyline stroke="#007856" stroke-width="4" fill="none" points="${active.join(' ')}"/>
    ${[start, finish].map(([x, y]) => `<path stroke="#16856b" stroke-dasharray="3 4" d="M${x} ${y}V160"/><circle cx="${x}" cy="${y}" r="6" fill="white" stroke="#007856" stroke-width="3"/>`).join('')}
    ${valueLabel(start, money(amount), false)}
    ${valueLabel(finish, money(prices[last]), true)}`;
  el('plot').setAttribute('aria-label', prices.map((p, i) => `${i + base} ${money(p)}`).join(', '));
  suggest(
    `${title} · ${money(amount)} in January ${from.value} bought about as much as ${money(prices[last])} in January ${to.value} (${change}, U.S. CPI-U).`,
    { dollars: amount, from: from.valueAsNumber, to: to.valueAsNumber },
  );
}
const plot = document.querySelector<SVGSVGElement>('#plot')!;
function scrub(event: PointerEvent) {
  const x = new DOMPoint(event.clientX, event.clientY).matrixTransform(plot.getScreenCTM()!.inverse()).x;
  const year = base + Math.round((x - 12) / 52);
  to.valueAsNumber = Math.min(end, Math.max(from.valueAsNumber + 1, year));
  update();
}
plot.onpointerdown = (event) => {
  plot.setPointerCapture(event.pointerId);
  scrub(event);
};
plot.onpointermove = (event) => {
  if (plot.hasPointerCapture(event.pointerId)) scrub(event);
};
from.oninput = () => {
  if (from.valueAsNumber >= to.valueAsNumber) to.valueAsNumber = from.valueAsNumber + 1;
  update();
};
to.oninput = () => {
  if (to.valueAsNumber <= from.valueAsNumber) from.valueAsNumber = to.valueAsNumber - 1;
  update();
};
dollars.oninput = update;
update();
