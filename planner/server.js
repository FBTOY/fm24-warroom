#!/usr/bin/env node
// Lightweight zero-dependency local server for FM24 Planner.
// Enables one-click save syncing & save-diff switching directly inside the browser (0 LLM tokens).
//
// Usage: node planner/server.js [--port 3456]

const http = require('http');
const fs = require('fs');
const path = require('path');
const { syncFromSave, compareSnapshotsFast, importAllSavesToSnapshots, listSnapshots, listSaves } = require('./sync_from_save');

const DIR = __dirname;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function getPort() {
  const idx = process.argv.indexOf('--port');
  if (idx !== -1 && process.argv[idx + 1]) return Number(process.argv[idx + 1]) || 3456;
  return Number(process.env.PORT) || 3456;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 64) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

let syncing = false;

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');

    if (req.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, syncing });
    }

    if (req.method === 'GET' && url.pathname === '/api/saves') {
      const saves = listSaves().slice(0, 20).map((s) => ({
        name: s.name,
        game: s.game,
        modified: s.modified instanceof Date ? s.modified.toISOString() : s.modified,
        sizeMb: Math.round(s.size / 1e6),
      }));
      return sendJson(res, 200, { ok: true, saves });
    }

    if (req.method === 'POST' && url.pathname === '/api/sync') {
      if (syncing) return sendJson(res, 409, { ok: false, error: '正在同步中，请稍候...' });
      const body = await readJsonBody(req);
      syncing = true;
      try {
        const result = await syncFromSave({
          save: body.save || null,
          prevSave: body.prevSave || null,
          prevSnapshot: body.prevSnapshot || null,
          club: body.club || null,
          rate: body.rate ? Number(body.rate) : 1.17,
        });
        return sendJson(res, 200, { ok: true, result });
      } finally {
        syncing = false;
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/compare') {
      if (syncing) return sendJson(res, 409, { ok: false, error: '正在同步中，请稍候...' });
      const body = await readJsonBody(req);
      if (body.prevSnapshot) {
        const result = compareSnapshotsFast({ prevSnapshotId: body.prevSnapshot });
        return sendJson(res, 200, { ok: true, fast: true, result });
      }
      if (body.prevSave) {
        syncing = true;
        try {
          const result = await syncFromSave({ prevSave: body.prevSave });
          return sendJson(res, 200, { ok: true, fast: false, result });
        } finally {
          syncing = false;
        }
      }
      return sendJson(res, 400, { ok: false, error: '请指定 prevSnapshot 或 prevSave' });
    }

    if (req.method === 'POST' && url.pathname === '/api/import-saves') {
      if (syncing) return sendJson(res, 409, { ok: false, error: '正在同步中，请稍候...' });
      syncing = true;
      try {
        const imp = await importAllSavesToSnapshots();
        const result = await syncFromSave({});
        return sendJson(res, 200, { ok: true, importedCount: imp.imported.length, result });
      } finally {
        syncing = false;
      }
    }

    // Static files inside planner/ (fallback to *.demo.js when personal data.js/profiles.js do not exist yet)
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
    let filePath = path.resolve(DIR, rel);
    if (!fs.existsSync(filePath) && (rel === 'data.js' || rel === 'profiles.js')) {
      const demoPath = path.resolve(DIR, rel.replace(/\.js$/, '.demo.js'));
      if (fs.existsSync(demoPath)) filePath = demoPath;
    }
    if (!filePath.startsWith(DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err.message || String(err) });
  }
});

const port = getPort();
server.listen(port, '127.0.0.1', () => {
  console.log(`FM24 助教看板已启动: http://127.0.0.1:${port}`);
  console.log('在浏览器打开该地址，即可使用页面内「一键同步存档」与全套离线属性对比功能（0 token）。');
});
