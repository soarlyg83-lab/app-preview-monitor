import http from 'node:http';
import { readFile } from 'node:fs/promises';

const files = new Map([
  ['/', 'index.html'],
  ['/demo', 'demo.html'],
]);

const server = http.createServer(async (req, res) => {
  if (!['localhost:4780', '127.0.0.1:4780'].includes(req.headers.host)) {
    res.writeHead(403).end();
    return;
  }
  const file = files.get(new URL(req.url, 'http://localhost').pathname);
  if (!file || req.method !== 'GET') {
    res.writeHead(404).end();
    return;
  }
  try {
    const body = await readFile(new URL(file, import.meta.url));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(body);
  } catch {
    res.writeHead(500).end('Preview file unavailable.');
  }
});
server.listen(4780, '127.0.0.1', () => console.log('Open http://127.0.0.1:4780'));
