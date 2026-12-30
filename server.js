// 零依赖静态服务器:node server.js [--no-open]
const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 8420;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.atlas': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.skel': 'application/octet-stream',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400); return res.end('Bad request');
  }
  if (pathname === '/') pathname = '/index.html';
  const file = path.normalize(path.join(__dirname, pathname));
  if (!file.startsWith(__dirname)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found: ' + pathname); }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + PORT;
  console.log('Spine viewer 已启动: ' + url);
  if (!process.argv.includes('--no-open')) {
    require('child_process').exec('start "" "' + url + '"');
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log('端口 ' + PORT + ' 已被占用,可能服务器已在运行。');
    require('child_process').exec('start "" "http://127.0.0.1:' + PORT + '"');
  } else {
    console.error(err);
  }
  process.exit(err.code === 'EADDRINUSE' ? 0 : 1);
});
