// Original pixel art shared by the inert cover and the game.
type Ctx = CanvasRenderingContext2D;

export function landscape(c: Ctx, scene: number, x: number) {
  const [sky, haze, mountain, hills, shade, grass, soil] = [
    ['#74c7ff', '#fff5bd', '#a9ceec', '#699edf', '#4278c4', '#9ce86a', '#b0624e'],
    ['#a282f9', '#ffce98', '#df9fd1', '#ac7cc6', '#7856ae', '#ffbf67', '#9e5267'],
    ['#252860', '#956bee', '#6a67c7', '#534392', '#382965', '#62e7d4', '#574385'],
  ][scene];
  const rect = (color: string, a: number, b: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(Math.floor(a), b, w, h);
  };
  const gradient = c.createLinearGradient(0, 0, 0, 122);
  gradient.addColorStop(0, sky);
  gradient.addColorStop(1, haze);
  c.fillStyle = gradient;
  c.fillRect(0, 0, 320, 160);
  if (scene === 2) for (let i = 0; i < 46; i++) rect('#fff9dc', (i * 43) % 320, (i * i * 17) % 90, 1, 1);
  for (let i = -16; i <= 16; i++) {
    const half = Math.floor(Math.sqrt(16 * 16 - i * i));
    rect('#fff6bf', 249 - half, 43 + i, half * 2, 1);
  }
  for (const [a, b, size] of [
    [43, 24, 2],
    [125, 57, 1],
    [210, 14, 1],
    [286, 55, 2],
    [11, 82, 1],
    [168, 36, 1],
  ]) {
    const pos = ((a + 400 - ((x * 0.13) % 400)) % 400) - 36;
    for (const [left, y, width] of [
      [0, 10, 38],
      [3, 7, 30],
      [8, 4, 16],
      [11, 1, 10],
      [14, 0, 5],
      [25, 5, 4],
    ]) {
      rect(scene === 2 ? '#a699ff' : '#fffdf3', pos + left * size, b + y * size, width * size, 4 * size);
    }
    rect(scene === 2 ? '#7766bf' : '#dfedff', pos + 4 * size, b + 13 * size, 29 * size, 2 * size);
  }
  for (const [speed, color, h, step] of [
    [0.25, mountain, 87, 3],
    [0.42, hills, 109, 3],
    [0.63, shade, 127, 2],
  ] as const) {
    for (let i = 0; i < 320; i += step) {
      const t = (i + Math.floor(x * speed)) / 11;
      const y =
        h +
        Math.round(
          (Math.sin(t * 0.58) * 6 + Math.sin(t * 0.26) * 5 + Math.cos(t * 1.1) * 2) * (1 - speed) * 0.8,
        ) *
          step;
      rect(color, i, y, step, 160 - y);
    }
  }
  rect(soil, 0, 136, 320, 24);
  for (let i = 0; i < 32; i++) {
    const a = ((i * 11 + 352 - (x % 352)) % 352) - 12;
    rect('#291a3d44', a, 145 + (i % 3) * 4, 6, 3);
    rect('#ffd9a165', a, 143 + (i % 3) * 4, 5, 2);
    rect('#24133477', a, 139, 11, 4);
    rect(grass, a, 138, 4, 3);
    if (i % 3 === 0) rect(grass, a, 133, 2, 4);
  }
  rect(grass, 0, 136, 320, 3);
  rect('#fffebb', 0, 136, 320, 1);
}

const cat = [
  '     ##     ##   ',
  '     #o#   #o#   ',
  '     #oo###oo#   ',
  '    #ooooooooo#  ',
  '    #oooo#ooo##  ',
  ' ## #oooo#ooo##  ',
  ' #w##oooowwwww#  ',
  ' #oo#ooowww#w#   ',
  '  ##obbbbbbb#    ',
  '   #ooooowww#    ',
  '   #oooooww#     ',
  '    #w#  #w#     ',
  '    ##   ##      ',
];

export function runner(c: Ctx, x: number, y: number, scale: number, step = 0) {
  const colors: Record<string, string> = { '#': '#291937', o: '#ff8b38', b: '#175fd6', w: '#fffbde' };
  cat.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch === ' ') return;
      c.fillStyle = colors[ch];
      c.fillRect(
        Math.round(x) + (i + (j > 10 ? step * (i < 8 ? -1 : 1) : 0)) * scale,
        Math.round(y) + j * scale,
        scale,
        scale,
      );
    }),
  );
}

export function gem(c: Ctx, x: number, y: number, scale: number) {
  for (let i = -5; i <= 5; i++) {
    const r = 5 - Math.abs(i);
    c.fillStyle = '#9c3214';
    c.fillRect(x - r * scale, y + i * scale, (2 * r + 1) * scale, scale);
    if (r > 0) {
      c.fillStyle = i < 0 ? '#fff477' : '#ffb800';
      c.fillRect(x - (r - 1) * scale, y + i * scale, (2 * r - 1) * scale, scale);
    }
  }
  c.fillStyle = '#fff';
  c.fillRect(x - scale, y - 2 * scale, scale, scale * 2);
}
