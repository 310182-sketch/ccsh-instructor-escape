const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const types = {'.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.txt':'text/plain; charset=utf-8'}
const server = http.createServer((req, res) => {
  let file
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name))
  } catch { res.writeHead(400); res.end(); return }
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return }
    res.writeHead(200, {'Content-Type':types[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store'})
    res.end(req.method === 'HEAD' ? undefined : data)
  })
})
server.on('error', error => { console.error(error.message); process.exitCode = 1 })
server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log('開啟 http://127.0.0.1:' + server.address().port))
