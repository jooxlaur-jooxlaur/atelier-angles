// Petit serveur http qui compresse (gzip) comme GitHub Pages, pour mesurer les essais honnêtement.
// Usage : node tests/serveur-gz.js DOSSIER PORT
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.resolve(process.argv[2] || '.'), PORT = +(process.argv[3] || 8767);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.wasm': 'application/wasm', '.pck': 'application/octet-stream', '.png': 'image/png', '.json': 'application/json' };
const cache = new Map();
http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const type = TYPES[path.extname(f)] || 'application/octet-stream';
  const gz = /gzip/.test(q.headers['accept-encoding'] || '') && !/png/.test(type);
  if (!gz) { r.writeHead(200, { 'Content-Type': type }); return fs.createReadStream(f).pipe(r); }
  const k = f + fs.statSync(f).mtimeMs;
  if (!cache.has(k)) cache.set(k, zlib.gzipSync(fs.readFileSync(f), { level: 6 }));
  r.writeHead(200, { 'Content-Type': type, 'Content-Encoding': 'gzip' }); r.end(cache.get(k));
}).listen(PORT, () => console.log('http://localhost:' + PORT));
