import { el, mount, settings, suggest, title } from './kit';

// A short, transparent exercise. +x favours markets, +y favours
// individual choice. Rotate which end of each axis agreement represents.
const topics = [
  ['Public funds should cover a basic income for everyone.', -1, 0],
  ['Public demonstrations should require a permit, even for small groups.', 0, -1],
  ['Private firms should set their own prices for essential utilities.', 1, 0],
  ['Adults should be free to choose which books and films they can access.', 0, 1],
  ['Taxes on high incomes should rise to fund public services.', -1, 0],
  ['People should be free to criticise their government anonymously.', 0, 1],
  ['A city should sell its public transport company to private operators.', 1, 0],
  ['Police should be allowed to use facial recognition in public spaces.', 0, -1],
  ['Large employers should be required to share profits with workers.', -1, 0],
  ['Adults should be free to take personal risks in extreme sports.', 0, 1],
  ['Employers and workers should negotiate pay without a statutory minimum wage.', 1, 0],
  ['A national identity card should be compulsory for every adult.', 0, -1],
] as const;
const questions = topics.slice(settings.set * 4, settings.set * 4 + settings.length);
const options = ['Strongly disagree', 'Disagree', 'Unsure', 'Agree', 'Strongly agree'];

mount(
  `<div class="stack">
  <h1 id="title"></h1>
  <div class="row"><progress id="progress" aria-label="Quiz progress" max="${questions.length}"></progress><span id="counter"></span></div>
  <div id="survey" class="stack">
    <h2 id="question" aria-live="polite"></h2>
    <div id="choices"></div>
  </div>
  <div id="result" hidden>
    <div class="grid" role="img" id="grid">
      <span class="north">Personal freedom</span><span class="south">Public order</span>
      <span class="west">State</span><span class="east">Market</span><div id="dot"></div>
    </div>
    <p id="summary"></p>
  </div>
  <div class="row"><button id="back">Back</button><button class="primary" id="next">Next</button></div>
  <small class="muted" id="note">A quick political compass, just for discussion. Answers stay in this session. Sharing your result is optional.</small>
  <details><summary>How it's scored</summary><p>Answers range from −2 to +2. Each question contributes to one axis. We divide each sum by its maximum and multiply by 100. This is an informal exercise, not a validated measure.</p><ol id="rubric"></ol></details>
</div>`,
  `
:root{background:#faf8ff;--accent:#633baf}
progress{width:100%;height:8px;accent-color:var(--accent)}
#counter{white-space:nowrap;font-weight:600;color:#7144bd}
#choices{display:grid;gap:7px}
#choices button{text-align:left}
[aria-pressed=true]{border-color:#7449c2;background:#efe8ff;color:#4d2a92;box-shadow:inset 0 0 0 1px var(--accent)}
#next:disabled{opacity:.52}
#back:disabled{visibility:hidden}
h2{min-height:3.9em;display:flex;align-items:center}
.grid{position:relative;width:min(64%,250px);margin:30px auto 34px;aspect-ratio:1;border:1px solid #d5cce4;background:linear-gradient(90deg,#fff6 1px,transparent 1px),linear-gradient(#fff6 1px,transparent 1px),conic-gradient(#c0e8fd 25%,#d1c9fb 25% 50%,#ffcdbf 50% 75%,#c5efd9 75%);background-size:10% 10%,10% 10%,cover}
.grid:before,.grid:after{content:"";position:absolute;background:#624c8a9c;top:50%;width:100%;height:1px}
.grid:after{left:50%;top:0;height:100%;width:1px}
.grid span {position:absolute;font-size:13px;font-weight:600;white-space:nowrap}
.north,.south{left:50%;transform:translateX(-50%);bottom:calc(100% + 6px)}
.south{bottom:auto;top:calc(100% + 6px)}
.west,.east{top:50%;transform:translateY(-50%);right:calc(100% + 7px)}
.east{right:auto;left:calc(100% + 7px)}
#dot{position:absolute;background:#492482;border:3px solid white;box-shadow:0 1px 5px #23135480;width:19px;height:19px;border-radius:50%;transform:translate(-50%,-50%);z-index:1}
#summary{text-align:center;font-weight:650}
details,small.muted{font-size:13px}
summary{cursor:pointer;color:#543390;font-weight:650}
`,
);

let index = 0;
const answers: number[] = [];
const back = el<HTMLButtonElement>('back'),
  next = el<HTMLButtonElement>('next');
const direction = (x: number, y: number) =>
  x > 0 ? 'market' : x < 0 ? 'state' : y > 0 ? 'personal freedom' : 'public order';
for (const [text, x, y] of questions) {
  const li = document.createElement('li');
  li.textContent = text + ' Agreement points toward ' + direction(x, y) + '.';
  el('rubric').append(li);
}
const buttons = options.map((text, i) => {
  const button = document.createElement('button');
  button.textContent = text;
  button.onclick = () => {
    answers[index] = i - 2;
    render();
  };
  el('choices').append(button);
  return button;
});
function render() {
  const done = index === questions.length;
  back.disabled = index === 0;
  next.disabled = !done && answers[index] === undefined;
  next.textContent = done ? 'Start over' : index === questions.length - 1 ? 'Show result' : 'Next';
  el('survey').hidden = done;
  el('result').hidden = !done;
  el<HTMLProgressElement>('progress').value = done ? questions.length : index;
  el('counter').textContent = done ? 'Result' : `${index + 1} of ${questions.length}`;
  if (!done) {
    suggest('');
    el('question').textContent = questions[index][0];
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(answers[index] === i - 2)));
    return;
  }
  const score = (axis: 1 | 2) =>
    Math.round((100 * questions.reduce((sum, q, i) => sum + q[axis] * answers[i], 0)) / questions.length);
  const x = score(1),
    y = score(2);
  el('dot').style.left = 50 + x / 2 + '%';
  el('dot').style.top = 50 - y / 2 + '%';
  const summary = `Economy ${x > 0 ? '+' : ''}${x} · Civil liberties ${y > 0 ? '+' : ''}${y}`;
  el('summary').textContent = summary;
  el('grid').setAttribute('aria-label', summary);
  suggest(`My ${title} result: ${summary} (−100 to +100).`);
}
back.onclick = () => {
  index--;
  render();
  buttons[0].focus();
  scrollTo(0, 0);
};
next.onclick = () => {
  if (index === questions.length) {
    index = 0;
    answers.length = 0;
  } else index++;
  render();
  if (index < questions.length) buttons[0].focus({ preventScroll: true });
  scrollTo(0, 0);
};
render();
