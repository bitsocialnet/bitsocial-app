// Bundle each fixture as an independent, editable HTML program. The shell gets
// strings, never an import of runnable app code. No server needed after build.
import { build } from 'esbuild';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const read = (path) => readFile(path, 'utf8');
const atlas = JSON.parse(await read('node_modules/world-atlas/countries-110m.json'));
const countries = feature(atlas, atlas.objects.countries).features;
const outlines = Object.fromEntries(
  [
    'Italy',
    'Japan',
    'Australia',
    'Brazil',
    'Mexico',
    'Greece',
    'India',
    'South Africa',
    'Egypt',
    'Argentina',
    'Madagascar',
    'Thailand',
    'Germany',
    'Vietnam',
    'Portugal',
    'Spain',
    'Chile',
    'Turkey',
    'Sweden',
    'New Zealand',
    'United Kingdom',
    'South Korea',
    'Poland',
    'Iceland',
  ].map((name) => {
    const shape = countries.find((f) => f.properties.name === name);
    if (!shape) throw new Error('Missing map for ' + name);
    const projection = geoMercator().fitExtent(
      [
        [6, 6],
        [294, 194],
      ],
      shape,
    );
    return [name, geoPath(projection).digits(1)(shape)];
  }),
);

const bundle = async (entry, options = {}) => {
  const result = await build({
    entryPoints: [entry],
    target: 'es2022',
    bundle: true,
    write: false,
    format: 'iife',
    charset: 'utf8',
    outfile: 'bundle.js',
    ...options,
  });
  return result.outputFiles;
};

const programs = {};
for (const name of ['orbit', 'hop', 'atlas', 'dollar', 'compass']) {
  const [js] = await bundle('src/apps/' + name + '.ts', {
    define: { OUTLINES: JSON.stringify(outlines) },
  });
  programs[name] = js.text;
}

const files = await bundle('src/main.tsx', {
  minify: true,
  loader: { '.woff2': 'dataurl', '.png': 'dataurl' },
  define: {
    PROGRAMS: JSON.stringify(programs),
    APP_CSS: JSON.stringify(await read('src/apps/common.css')),
    'process.env.NODE_ENV': '"production"',
  },
});
const licenses = await Promise.all(
  [
    'react',
    'react-dom',
    'scheduler',
    'lucide-react',
    '@fontsource-variable/exo',
    '@fontsource-variable/manrope',
  ].map(async (name) => name + '\n' + (await read('node_modules/' + name + '/LICENSE'))),
);
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'; frame-src 'none'">
<title>Bitsocial · Mini Apps</title>
<link rel="icon" href="data:image/png;base64,${(await readFile('src/bitsocial.png')).toString('base64')}">
<style>${files.find((f) => f.path.endsWith('.css')).text}</style>
</head>
<body>
<div id="root"></div>
<script>${files.find((f) => f.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script')}</script>
<!-- Third-party notices
${licenses.join('\n\n').replaceAll('--', '- -')}
-->
</body>
</html>`;

await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', html);
console.log('Built dist/index.html (' + Math.round(Buffer.byteLength(html) / 1024) + ' KiB)');
if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT ?? 4178);
  createServer((req, res) => {
    if (req.url !== '/' && req.url !== '/index.html') return res.writeHead(404).end();
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    });
    res.end(html);
  }).listen(port, '127.0.0.1', () => console.log('Bitsocial demo at http://127.0.0.1:' + port));
}
