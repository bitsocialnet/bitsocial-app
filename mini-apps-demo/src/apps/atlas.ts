import { el, mount, settings, suggest, title } from './kit';

// A UTC day and edition select the same shuffled deck for everyone.
const day = new Date().toISOString().slice(0, 10);
let state = (Number(day.replaceAll('-', '')) + settings.edition * 31) >>> 0;
function shuffle(list: string[]) {
  for (let i = list.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
const names = Object.keys(OUTLINES);
const rounds = shuffle([...names])
  .slice(0, settings.rounds)
  .map((name) => ({
    name,
    options: shuffle([name, ...shuffle(names.filter((n) => n !== name)).slice(0, 3)]),
  }));

mount(
  `<div class="stack">
  <h1 id="title"></h1>
  <div class="row"><h2 id="question">Which country is this?</h2><span id="counter"></span></div>
  <progress aria-label="Countries answered" id="progress" value="0" max="${rounds.length}"></progress>
  <div class="map">
    <svg viewBox="0 0 300 200" role="img" aria-label="Country outline"><path id="shape" fill="#28746b" stroke="#1b544a" stroke-width="1"/></svg>
    <div id="finish" hidden><h2>Round complete</h2><strong id="score"></strong></div>
  </div>
  <div id="answers"></div>
  <div class="row"><span id="feedback" role="status"></span><button id="next" class="primary" hidden></button></div>
  <small class="muted">${day} UTC · Edition ${settings.edition} · Outlines from Natural Earth</small>
</div>`,
  `
:root{--accent:#10695d; background:#f6faf8}
h1,h2{color:#14463f}
h2{font-size:20px}
#counter{flex-shrink:0;font-weight:650;font-size:14px}
progress{width:100%;height:6px;border-radius:4px;overflow:hidden;border:0;background:#d6e8df;accent-color:var(--accent)}
progress::-webkit-progress-bar{background:#d6e8df}
progress::-webkit-progress-value{background:var(--accent)}
.map{display:grid;place-items:center;min-height:180px;border-radius:18px;background:linear-gradient(#30786914 1px, transparent 1px),linear-gradient(90deg, #30786914 1px, transparent 1px),#dbf2ee;background-size:28px 28px}
.map svg {height: min(36vh,200px);filter:drop-shadow(0 3px 0 #ffffff)}
#answers{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
#answers button.correct{border-color:#468f75;color:#094f38;background:#d5f8e6}
#answers button.miss {border-color:#ef9395;color:#8d1c23;background:#ffe5e9}
#feedback{font-size:14px;font-weight:600}
#next{flex-shrink:0}
#finish{text-align:center}
#score{font-size:40px;color:#114f43}
.stack{gap:12px}
`,
);

let index = 0,
  score = 0,
  marks = '';
const next = el<HTMLButtonElement>('next'),
  answers = el('answers'),
  shape = document.querySelector('path')!;
function choose(guess: string) {
  const { name } = rounds[index];
  const right = guess === name;
  if (right) score++;
  marks += right ? '●' : '○';
  for (const button of answers.querySelectorAll('button')) {
    button.disabled = true;
    if (button.textContent === name) button.className = 'correct';
    else if (button.textContent === guess) button.className = 'miss';
  }
  el<HTMLProgressElement>('progress').value = index + 1;
  el('feedback').textContent = right ? 'Correct!' : 'It was ' + name + '.';
  next.hidden = false;
  next.textContent = index === rounds.length - 1 ? 'See score' : 'Next';
  next.focus();
}
function show() {
  const round = rounds[index];
  next.hidden = true;
  el('feedback').textContent = '';
  answers.replaceChildren();
  if (!round) {
    el('question').textContent = 'Your score';
    shape.parentElement!.style.display = 'none';
    el('finish').hidden = false;
    el('score').textContent = `${score} / ${rounds.length}`;
    el('feedback').textContent = marks;
    el('counter').textContent = 'Finished';
    next.hidden = false;
    next.textContent = 'Play again';
    suggest(`${title} · ${day} · ${score}/${rounds.length} ${marks}`);
    return;
  }
  shape.setAttribute('d', OUTLINES[round.name]);
  el('counter').textContent = `${index + 1} of ${rounds.length}`;
  for (const option of round.options) {
    const button = document.createElement('button');
    button.textContent = option;
    button.onclick = () => choose(option);
    answers.append(button);
  }
}
next.onclick = () => {
  if (index === rounds.length) {
    index = score = 0;
    marks = '';
    el('question').textContent = 'Which country is this?';
    shape.parentElement!.style.display = '';
    el('finish').hidden = true;
    el<HTMLProgressElement>('progress').value = 0;
    suggest('');
  } else index++;
  show();
  answers.querySelector('button')?.focus({ preventScroll: true });
  scrollTo(0, 0);
};
show();
