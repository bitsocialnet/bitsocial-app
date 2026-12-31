export const templates = {
  orbit: {
    title: 'Orbit Lab',
    category: 'Simulation',
    action: 'Explore',
    description: 'Launch a planet into orbit',
    controls: [
      { key: 'mass', label: 'Sun mass', min: 40, max: 180, step: 5, initial: 100, unit: '%' },
      { key: 'speed', label: 'Launch speed', min: 40, max: 180, step: 5, initial: 85, unit: '%' },
    ],
  },
  hop: {
    title: 'Cloud Hop',
    category: 'Arcade game',
    action: 'Play',
    description: 'Collect gems and dodge crystals',
    controls: [
      { key: 'pace', label: 'Speed', min: 100, max: 240, step: 10, initial: 140, unit: ' px/s' },
      { key: 'gravity', label: 'Gravity', min: 70, max: 170, step: 5, initial: 100, unit: '%' },
      { key: 'scene', label: 'Sky', options: ['Daylight', 'Sunset', 'Moonlight'], initial: 0 },
    ],
  },
  atlas: {
    title: 'Atlas Daily',
    category: 'Daily game',
    action: 'Play',
    description: 'Name the country by its outline',
    controls: [
      { key: 'rounds', label: 'Countries per game', min: 3, max: 12, step: 1, initial: 10, unit: '' },
      { key: 'edition', label: 'Map shuffle', min: 1, max: 30, step: 1, initial: 1, unit: '' },
    ],
  },
  dollar: {
    title: 'Buying Power',
    category: 'Economics',
    action: 'Explore',
    description: 'Compare U.S. prices over time',
    controls: [
      { key: 'dollars', label: 'Starting amount', min: 10, max: 1000, step: 10, initial: 100, unit: ' USD' },
      { key: 'from', label: 'Starting year', min: 2016, max: 2025, step: 1, initial: 2016, unit: '' },
      { key: 'to', label: 'Ending year', min: 2017, max: 2026, step: 1, initial: 2026, unit: '' },
    ],
  },
  compass: {
    title: 'Civic Compass',
    category: 'Political quiz',
    action: 'Take quiz',
    description: 'Explore your political values',
    controls: [
      { key: 'length', label: 'Questions', min: 4, max: 8, step: 4, initial: 8, unit: '' },
      { key: 'set', label: 'First topic', options: ['Basic income', 'Tax policy'], initial: 0 },
    ],
  },
} as const;

export type Kind = keyof typeof templates;
export const kinds = Object.keys(templates) as Kind[];
export type MiniApp = { title: string } & (
  { kind: Kind; settings: Record<string, number> } | { kind: 'html'; source: string }
);
export const people = {
  nova: { name: 'Luna Park', handle: 'luna.bso' },
  finn: { name: 'Finn Costa', handle: 'finn.bso' },
  mia: { name: 'Mia Rivera', handle: 'mia.bso' },
  ken: { name: 'Ken Ito', handle: 'ken.bso' },
  liv: { name: 'Olivia Reid', handle: 'liv.bso' },
  me: { name: 'Alex Morgan', handle: 'alex.bso' },
};
export type Author = keyof typeof people;
export type Post = {
  id: string;
  author: Author;
  text: string;
  app?: MiniApp;
  parent?: string;
  likes: number;
  // Demo posts use a relative label. Local posts keep their actual creation time.
  time: string | number;
};
export type Reply = Pick<Post, 'id' | 'author' | 'text' | 'time'> & { post: string };
export type State = {
  posts: Post[];
  replies: Reply[];
  likes: string[];
  bookmarks: string[];
  dark: boolean;
};

export function freshApp(kind: Kind): MiniApp {
  const { title, controls } = templates[kind];
  return { kind, title, settings: Object.fromEntries(controls.map((c) => [c.key, c.initial])) };
}

export const examples: Post[] = [
  {
    id: 'orbit',
    author: 'nova',
    time: '8m',
    likes: 128,
    app: freshApp('orbit'),
    text: 'I built a tiny solar system. Can you find the sweet spot between falling into the sun and flying off into space?',
  },
  {
    id: 'hop',
    author: 'finn',
    time: '26m',
    likes: 94,
    app: freshApp('hop'),
    text: 'Got all 12 gems on my lunch break. Try remixing this with lower gravity for some ridiculous jumps.',
  },
  {
    id: 'atlas',
    author: 'mia',
    time: '1h',
    likes: 76,
    app: freshApp('atlas'),
    text: 'Ten countries, just the outlines. No borders, no labels. How many can you get today?',
  },
  {
    id: 'dollar',
    author: 'ken',
    time: '2h',
    likes: 53,
    app: freshApp('dollar'),
    text: 'What would a $100 shopping basket from 2016 cost a decade later? I plotted the U.S. price index so you can try your own numbers.',
  },
  {
    id: 'compass',
    author: 'liv',
    time: '4h',
    likes: 89,
    app: freshApp('compass'),
    text: 'Where do you land on markets and personal freedom? I made a short political compass quiz. You can see the scoring rules before you answer.',
  },
];
export const conversation: Reply[] = [
  {
    id: 'one',
    post: 'orbit',
    author: 'ken',
    time: '6m',
    text: 'Matching the sun mass and launch speed at 1× gave me a perfect circle.',
  },
  {
    id: 'two',
    post: 'orbit',
    author: 'mia',
    time: '4m',
    text: 'I tried 0.6× speed and the planet got dangerously close.',
  },
  {
    id: 'three',
    post: 'hop',
    author: 'nova',
    time: '18m',
    text: 'The little cat! I got 8 on my second try.',
  },
  { id: 'four', post: 'atlas', author: 'finn', time: '42m', text: 'I need to brush up on South America.' },
  {
    id: 'five',
    post: 'dollar',
    author: 'liv',
    time: '1h',
    text: 'The jump from 2021 to 2023 really stands out.',
  },
  {
    id: 'six',
    post: 'compass',
    author: 'mia',
    time: '3h',
    text: 'Curious how this changes with the shorter set of questions.',
  },
];

export const storageKey = 'bitsocial.mini-apps.demo.1';
export function emptyState(): State {
  return { posts: [], replies: [], likes: [], bookmarks: [], dark: false };
}
export function readState(): State {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (data && ['posts', 'replies', 'likes', 'bookmarks'].every((key) => Array.isArray(data[key])))
      return data;
  } catch {
    // Private browsing and some file URLs have no usable local storage.
  }
  return emptyState();
}

export function relativeTime(time: Post['time']) {
  if (typeof time === 'string') return time;
  const minutes = Math.floor((Date.now() - time) / 60000);
  if (minutes < 1) return 'now';
  if (minutes < 60) return minutes + 'm';
  if (minutes < 1440) return Math.floor(minutes / 60) + 'h';
  return Math.floor(minutes / 1440) + 'd';
}
export const newId = () => crypto.randomUUID();

export function appSource(app: MiniApp) {
  if (app.kind === 'html') return app.source;
  // Keep the configuration inert even if the title contains a closing script tag.
  const config = JSON.stringify({ settings: app.settings, title: app.title }).replaceAll('<', '\\u003c');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bitsocial Mini App</title>
<style>${APP_CSS}</style>
</head>
<body>
<main id="app"></main>
<script type="application/json" id="config">${config}</script>
<script>
${PROGRAMS[app.kind]}
</script>
</body>
</html>`;
}

export const starter = `<!doctype html>
<html lang="en">
<style>
body { background:#e4ecff; color:#153583; text-align:center;
       padding:3em 1em; font:18px system-ui }
button { font:inherit; border:0; border-radius:2em;
         padding:.8em 1.6em; background:#2048c8; color:white }
</style>
<h1>How high can you count?</h1>
<p id="total" aria-live="polite">0</p>
<button onclick="add()">Count up</button>
<script>
let count = 0;
function add() {
  count += 1;
  document.getElementById('total').textContent = count;
}
</script>
</html>`;

// Compare the immediate parent, including later generations of a remix.
// Do not persist a second copy of this information or trust a caption for it.
export function changes(parent: MiniApp, version: MiniApp): string {
  if (version.kind === 'html')
    return parent.kind === 'html' && version.source === parent.source ? '' : 'Custom HTML';
  if (parent.kind !== version.kind) return '';
  return templates[version.kind].controls
    .flatMap((control) => {
      const value = version.settings[control.key],
        original = parent.settings[control.key];
      if (value === original) return [];
      const format = (n: number) => ('options' in control ? control.options[n] : n + control.unit);
      return [control.label + ' ' + format(original) + ' → ' + format(value)];
    })
    .join(' · ');
}
