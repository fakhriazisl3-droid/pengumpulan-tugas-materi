const http = require('http');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const ALLOWED_COLLECTIONS = new Set(['accounts', 'assignments', 'submissions', 'materials']);
const MAX_BODY_BYTES = 12 * 1024 * 1024; // 12 MB for base64 attachments

// Initialize SQLite database in ./data/akademik.db
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'akademik.db');
const db = new DatabaseSync(dbPath);
db.exec(`
  CREATE TABLE IF NOT EXISTS records (
    collection TEXT NOT NULL,
    id TEXT NOT NULL,
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (collection, id)
  )
`);

const stmtSelectAll = db.prepare('SELECT collection, data FROM records ORDER BY rowid ASC');
const stmtDeleteCollection = db.prepare('DELETE FROM records WHERE collection = ?');
const stmtInsertRecord = db.prepare('INSERT INTO records (collection, id, data, updated_at) VALUES (?, ?, ?, ?)');

function readAllCollections() {
  const result = { accounts: [], assignments: [], submissions: [], materials: [] };
  for (const row of stmtSelectAll.all()) {
    if (!ALLOWED_COLLECTIONS.has(row.collection)) continue;
    try {
      result[row.collection].push(JSON.parse(row.data));
    } catch (_) {}
  }
  return result;
}

function replaceCollection(collection, items) {
  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    stmtDeleteCollection.run(collection);
    for (const item of items) {
      if (!item || !item.id) continue;
      const safe = { ...item };
      delete safe.password;
      stmtInsertRecord.run(collection, String(safe.id), JSON.stringify(safe), now);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : null);
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip'
};

const server = http.createServer(async (req, res) => {
  const reqPath = decodeURI((req.url || '/').split('?')[0]);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  // API Routes
  if (reqPath === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { ok: true, engine: 'sqlite', dbPath: 'data/akademik.db' });
    return;
  }

  if (reqPath === '/api/sync' && req.method === 'GET') {
    sendJson(res, 200, readAllCollections());
    return;
  }

  if (reqPath.startsWith('/api/collection/') && req.method === 'PUT') {
    const name = reqPath.slice('/api/collection/'.length);
    if (!ALLOWED_COLLECTIONS.has(name)) {
      sendJson(res, 404, { ok: false, error: 'Collection not found' });
      return;
    }
    try {
      const body = await readJsonBody(req);
      if (!Array.isArray(body)) {
        sendJson(res, 400, { ok: false, error: 'Body must be an array' });
        return;
      }
      replaceCollection(name, body);
      sendJson(res, 200, { ok: true, count: body.length });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  // Static file serving
  const targetPath = reqPath === '/' ? '/index.html' : reqPath;
  const safePath = path.normalize(targetPath).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(__dirname, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
          <meta charset="UTF-8">
          <title>404 - Halaman Tidak Ditemukan</title>
          <style>
            body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
            h1 { font-size: 3rem; margin-bottom: 0.5rem; color: #6366f1; }
            p { color: #94a3b8; font-size: 1.1rem; }
            a { color: #38bdf8; text-decoration: none; font-weight: bold; }
          </style>
        </head>
        <body>
          <div>
            <h1>404</h1>
            <p>Halaman atau file tidak ditemukan di server Pengumpulan Tugas &amp; Materi.</p>
            <p><a href="/">Kembali ke Beranda</a></p>
          </div>
        </body>
        </html>
      `);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*'
    });

    fs.createReadStream(filePath).pipe(res);
  });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Server Pengumpulan Tugas & Materi + SQLite Aktif!`);
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🗄️  Database: ${dbPath}`);
    console.log(`====================================================`);
  });
}

module.exports = { server, db, readAllCollections, replaceCollection };
