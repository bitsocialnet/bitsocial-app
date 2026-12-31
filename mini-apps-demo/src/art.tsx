import { useId } from 'react';
import { CodeXml } from 'lucide-react';
import { type Author, type MiniApp } from './model';
import { landscape, runner, gem } from './pixel-art';

// Profile pictures are fictional, drawn for the local demo.
const faces = {
  nova: ['#ffbe82', '#ffc594', '#231a38', '#833950'],
  finn: ['#9aedcd', '#f2af79', '#5a2e22', '#195484'],
  mia: ['#dcbfff', '#995235', '#381c33', '#ffb33f'],
  ken: ['#bee0ff', '#ffe0b0', '#142644', '#257a71'],
  liv: ['#ffd4e4', '#f2bb8a', '#a44231', '#263966'],
  me: ['#b2ccff', '#e59c73', '#272037', '#1b4bb6'],
};

export function Avatar({ id }: { id: Author }) {
  const [bg, skin, hair, shirt] = faces[id];
  const long = ['nova', 'mia', 'liv'].includes(id);
  const glasses = ['ken', 'liv'].includes(id);
  return (
    <svg viewBox="0 0 80 80" className="avatar" aria-hidden="true">
      <rect width="80" height="80" fill={bg} />
      {long && <path d="M22 18Q38 0 56 19L72 66L10 67Z" fill={hair} />}
      {id === 'mia' && (
        <g fill={hair}>
          <circle cx="23" cy="21" r="13" />
          <circle cx="56" cy="19" r="14" />
          <circle cx="38" cy="17" r="13" />
        </g>
      )}
      <path d="M10 80Q13 59 34 58H48Q70 63 71 80Z" fill={shirt} />
      <path d="M34 47H48V62Q40 71 32 61Z" fill={skin} />
      <path d="M34 47H48V54L34 60Z" fill="#792d205c" />
      <g transform={long ? 'rotate(7 40 36)' : 'rotate(-7 40 36)'}>
        <rect x="17" y="12" width="46" height="37" rx="18" fill={hair} />
        <ellipse cx="22" cy="40" rx="6" ry="7" fill={skin} />
        <path d="M24 28Q29 13 48 16Q63 16 60 39Q60 57 43 57Q27 56 24 40Z" fill={skin} />
        <path
          d={
            long
              ? 'M19 38Q15 9 40 9Q63 8 64 34Q54 30 47 21Q37 32 27 33L26 42Z'
              : 'M21 37L15 25L21 23L17 14L26 16L35 8L43 12L55 7L55 13L67 17L61 28L53 24L39 29L33 24L27 31L26 40Z'
          }
          fill={hair}
        />
        {id === 'finn' && <path d="M14 31Q13 10 34 6Q54 3 62 21L69 25L22 30Z" fill="#16417a" />}
        {id === 'me' && (
          <path
            d="M16 33Q10 10 29 8Q39 0 53 9Q64 9 65 21Q64 28 57 28Q49 22 43 29Q37 32 32 27L23 38Z"
            fill={hair}
          />
        )}
        <g fill="#24172b">
          <ellipse cx="38" cy="38" rx="1.7" ry="2.6" />
          <ellipse cx="55" cy="37" rx="1.7" ry="2.6" />
        </g>
        <g stroke="#32192c" fill="none" strokeLinecap="round" strokeWidth="1.7">
          <path d="M34 34L40 33M52 33L56 32M47 38l2 5h-3M40 47q4 5 10 1" />
          {glasses && (
            <g strokeWidth="2.6">
              <circle cx="37" cy="38" r="7" />
              <circle cx="55" cy="37" r="7" />
              <path d="M44 37H48M30 37L23 36" />
            </g>
          )}
        </g>
        {long && <circle cx="21" cy="47" fill="#ffe582" r="3" />}
      </g>
      {id === 'me' && <path d="M21 80L26 63L36 79L50 62L60 80" fill="#ffffff49" />}
    </svg>
  );
}

function space(c: CanvasRenderingContext2D) {
  // A static illustration. Nothing moves or executes from a post in the feed.
  let seed = 52;
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  c.scale(2, 2);
  const sky = c.createLinearGradient(130, 0, 320, 270);
  sky.addColorStop(0, '#0c173c');
  sky.addColorStop(0.52, '#132f79');
  sky.addColorStop(1, '#595dd7');
  c.fillStyle = sky;
  c.fillRect(0, 0, 640, 270);
  function circle(x: number, y: number, r: number, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function halo(x: number, y: number, r: number, color: string) {
    const glow = c.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    glow.addColorStop(1, color.slice(0, 7) + '00');
    circle(x, y, r, glow);
  }
  halo(527, 162, 200, '#168affb0');
  halo(310, 288, 205, '#de73f3e8');
  for (let i = 0; i < 740; i++) {
    const x = rand() * 640,
      y = rand() * 270,
      r = rand() ** 3;
    c.globalAlpha = 0.35 + rand() * 0.65;
    circle(x, y, 0.23 + r * 0.86, i % 5 ? '#ffffff' : '#abd9ff');
    if (i % 70 === 0) {
      halo(x, y, 12, '#8bbdffcc');
      c.fillStyle = 'white';
      c.fillRect(x - 4, y - 0.42, 8, 0.84);
      c.fillRect(x - 0.42, y - 4, 0.84, 8);
    }
  }
  c.globalAlpha = 1;
  // Angled orbital planes with an occluded back and a visible foreground.
  function orbit(rx: number, ry: number, angle: number, color: string, front = false) {
    c.beginPath();
    c.ellipse(452, 129, rx, ry, angle, 0, front ? Math.PI : Math.PI * 2);
    c.strokeStyle = color;
    c.lineWidth = 1.2;
    c.stroke();
  }
  orbit(314, 141, -0.39, '#9cc9ff8c');
  orbit(200, 88, -0.39, '#b2e3ffb3');
  orbit(280, 70, 0.57, '#95d4ff70');
  for (let i = 0; i < 25; i++) {
    c.strokeStyle = `rgba(198,239,255,${0.16 + rand() * 0.45})`;
    c.lineWidth = i % 4 ? 0.6 : 1.55;
    c.beginPath();
    c.ellipse(452, 129, 113 + i * 1.6, 22 + i * 0.68, -0.39, Math.PI, Math.PI * 2);
    c.stroke();
  }
  halo(451, 125, 133, '#6bc6ffff');
  const g = c.createLinearGradient(391, 42, 491, 212);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.11, '#93f1ff');
  g.addColorStop(0.34, '#3998ed');
  g.addColorStop(0.72, '#393dd1');
  g.addColorStop(1, '#110e48');
  const r = 80;
  circle(452, 129, r, g);
  c.save();
  c.clip();
  c.translate(452, 129);
  c.rotate(-0.29);
  for (let i = 0; i < 210; i++) {
    const y = rand() * 171 - 84,
      x = rand() * 220 - 120;
    c.lineWidth = 0.5 + rand() ** 3 * 6;
    c.strokeStyle = i % 3 ? '#f3ffff21' : '#21127630';
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y - x * x * 0.0016);
    c.quadraticCurveTo(x + 15, y - x * (x + 30) * 0.0016, x + 30, y - (x + 30) ** 2 * 0.0016);
    c.stroke();
  }
  const shade = c.createRadialGradient(-34, -43, 12, -30, -44, 124);
  shade.addColorStop(0, '#8feeff44');
  shade.addColorStop(0.5, '#0a1e6500');
  shade.addColorStop(0.8, '#0f0b4aa8');
  shade.addColorStop(0.97, '#0f0a3b');
  shade.addColorStop(1, '#8347de');
  circle(0, 0, r, shade);
  c.restore();
  orbit(200, 88, -0.39, '#b2e3ffb3', true);
  orbit(280, 70, 0.57, '#c7e9ffc7', true);
  for (let i = 0; i < 25; i++) {
    c.strokeStyle = `rgba(198,239,255,${0.16 + rand() * 0.45})`;
    c.lineWidth = i % 4 ? 0.6 : 1.55;
    c.beginPath();
    c.ellipse(452, 129, 113 + i * 1.6, 22 + i * 0.68, -0.39, 0, Math.PI);
    c.stroke();
  }
  function rock(x: number, y: number, size: number, top: string, mid: string, bottom: string) {
    halo(x, y, size * 2.5, mid + '82');
    const stone = c.createRadialGradient(
      x - size * 0.55,
      y - size * 0.64,
      0,
      x - size * 0.33,
      y - size * 0.5,
      size * 1.54,
    );
    stone.addColorStop(0, top);
    stone.addColorStop(0.44, mid);
    stone.addColorStop(0.96, bottom);
    stone.addColorStop(1, mid);
    circle(x, y, size, stone);
  }
  rock(291, 87, 21, '#fff2a1', '#ff905d', '#923350');
  rock(585, 163, 10, '#fffbe8', '#d0b1ff', '#613dc5');
  rock(326, 221, 6, '#ecffff', '#74ffef', '#186c8b');
  rock(585, 22, 5, '#ffffff', '#ffb88d', '#cc4e73');
  // The ridgeline gives the illustration a foreground.
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ['#342778', '#1a205e', '#10163c'][i];
    c.beginPath();
    c.moveTo(0, 270);
    let rough = 0;
    for (let x = 0; x <= 640; x += 2) {
      rough = rough * 0.85 + rand() * 3 - 1.5;
      const ridge =
        202 +
        i * 18 +
        Math.sin(x * 0.022 + i) * 10 +
        Math.sin(x * 0.044) * 6 +
        53 * Math.sin((Math.PI * x) / 640) +
        rough;
      c.lineTo(x, ridge);
    }
    c.lineTo(640, 270);
    c.fill();
  }
}

// A hundred remixes of the same game should share one inert picture.
// There are only four possible rasters (one space scene, three skies).
const pictures = new Map<number, string>();
function CanvasArt({ scene = -1 }: { scene?: number }) {
  let src = pictures.get(scene);
  if (!src) {
    const canvas = document.createElement('canvas');
    const orbit = scene === -1;
    canvas.width = orbit ? 1280 : 320;
    canvas.height = orbit ? 540 : 135;
    const c = canvas.getContext('2d')!;
    if (orbit) space(c);
    else {
      c.translate(0, -16);
      landscape(c, scene, 0);
      runner(c, 193, 78, 3, 1);
      gem(c, 245, 66, 2);
      gem(c, 273, 46, 2);
      gem(c, 301, 66, 2);
    }
    src = canvas.toDataURL();
    pictures.set(scene, src);
  }
  return <img alt="" src={src} />;
}

function Poster({ app }: { app: MiniApp }) {
  const uid = useId();
  if (app.kind === 'orbit') return <CanvasArt />;
  if (app.kind === 'hop') return <CanvasArt scene={app.settings.scene} />;
  if (app.kind === 'html') return <CodeXml size={94} strokeWidth={1.3} />;
  if (app.kind === 'atlas')
    return (
      <svg viewBox="0 0 640 270">
        <defs>
          <clipPath id={uid}>
            <circle cx="475" cy="136" r="109" />
          </clipPath>
        </defs>
        <g transform="rotate(18 475 136)">
          <circle cx="475" cy="136" r="119" stroke="#24665d" strokeWidth="2" fill="none" />
          <path d="M475 4V268" stroke="#24665d" strokeWidth="8" />
          <circle cx="475" cy="136" r="109" fill="#219499" />
          <g clipPath={`url(#${uid})`}>
            <path
              fill="#d2ed87"
              d="M395 14L430 41L412 49L438 58L459 48L475 35L479 58L457 65L446 79L452 85L484 81L496 90L518 95L526 114L550 126L539 150L518 171L515 198L482 227L460 213L457 172L439 149L417 153L397 127L422 93L439 94L429 83L408 91L380 64ZM497 8L622 69L573 174L558 143L579 117L555 120L532 93L500 78L490 61L506 45L482 35ZM542 174L541 195L530 204L532 183Z"
            />
            <g fill="none" stroke="#fffc" opacity=".56" strokeWidth="1.5">
              {[32, 72, 97].map((r) => (
                <ellipse key={r} cx="475" cy="136" rx={r} ry="109" />
              ))}
              {[-80, -40, 0, 40, 80].map((y) => (
                <path key={y} d={`M360 ${136 + y}h230`} />
              ))}
            </g>
          </g>
        </g>
        <path
          d="M482 95C482 50 548 50 548 95Q548 117 515 149Q482 117 482 95"
          fill="#ff6846"
          stroke="#fff4dd"
          strokeWidth="5"
        />
        <circle cx="515" cy="94" r="12" fill="#fff5da" />
      </svg>
    );
  if (app.kind === 'dollar')
    return (
      <svg viewBox="0 0 640 270" fill="none">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${304 + i * 48} 0v270 M280 ${i * 40}h360`} stroke="#fff2" />
        ))}
        <path
          d="M270 231L310 213L345 200L373 167L410 181L443 160L471 106L508 80L546 94L596 38L640 56V270H270Z"
          fill="#a2ffd333"
        />
        <path
          d="M270 231L310 213L345 200L373 167L410 181L443 160L471 106L508 80L546 94L596 38L640 56"
          stroke="#c4ffad"
          strokeWidth="6"
        />
        <circle cx="471" cy="106" r="28" fill="#dcff9677" />
        <circle cx="471" cy="106" r="12" fill="white" />
        <circle cx="470" cy="106" r="5" fill="#00695c" />
      </svg>
    );
  return (
    <svg viewBox="0 0 640 270">
      <g transform="translate(465,135) rotate(15)">
        <circle r="114" fill="#fff" stroke="#34295d" strokeWidth="3" />
        <path d="M0 0H-101A101 101 0 0 1 0-101" fill="#b3ebd7" />
        <path d="M0 0V-101A101 101 0 0 1 101 0" fill="#b8d5fa" />
        <path d="M0 0H101A101 101 0 0 1 0 101" fill="#a695e8" />
        <path d="M0 0V101A101 101 0 0 1-101 0" fill="#ffc394" />
        {Array.from({ length: 36 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 10})`} d="M0 -88V-97" stroke="#343360" strokeWidth="2" />
        ))}
        <path d="M-57 67L-23-18L57-67L23 18Z" fill="#3c295a" />
        <path d="M-23-18L57-67L23 18Z" fill="#f45357" />
        <circle r="12" fill="white" />
      </g>
    </svg>
  );
}

export function Cover({ app, small = false }: { app: MiniApp; small?: boolean }) {
  const scene = app.kind === 'hop' ? app.settings.scene : 0;
  return (
    <div aria-hidden="true" className={`cover ${app.kind} scene${scene} ${small ? 'thumb' : ''}`}>
      <Poster app={app} />
      {!small && <div className={'lettering' + (app.title.length > 11 ? ' long' : '')}>{app.title}</div>}
    </div>
  );
}
