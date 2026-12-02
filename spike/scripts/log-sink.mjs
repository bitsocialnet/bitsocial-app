// Receives the spike app's log lines over HTTP (port 8099, reached via `adb reverse`) and appends
// them to the file given as the first argument.
import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';

const out = process.argv[2] ?? 'spike-log.txt';
createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    if (req.method === 'POST') appendFileSync(out, `${new Date().toISOString()} ${body}\n`);
    res.writeHead(204, { 'access-control-allow-origin': '*' }).end();
  });
}).listen(8099, '127.0.0.1', () => console.log(`log sink on 127.0.0.1:8099 -> ${out}`));
