// Servidor do Leitor de patrimônio: API de leituras e entrega do app.
// Sem dependências externas. Requer Node 22.13 ou mais novo (módulo nativo node:sqlite).
//
// Variáveis de ambiente:
//   TOKEN        senha de acesso (obrigatória, mínimo 8 caracteres)
//   PORT         porta HTTP (padrão 3000)
//   DB_FILE      caminho do banco SQLite (padrão server/data/leitor.db)
//   CORS_ORIGIN  origem liberada para o app em outro site, ex.: https://usuario.github.io (padrão *)

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT) || 3000;
const TOKEN = process.env.TOKEN || '';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'data', 'leitor.db');
const ROOT = path.join(__dirname, '..');
const ORIGENS_VALIDAS = ['teclado', 'câmera'];

if (TOKEN.length < 8) {
  console.error('Defina a variável de ambiente TOKEN com pelo menos 8 caracteres.');
  process.exit(1);
}

fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const db = new DatabaseSync(DB_FILE);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS leituras (
    id     TEXT PRIMARY KEY,
    codigo TEXT NOT NULL,
    ts     INTEGER NOT NULL,
    origem TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS leituras_codigo ON leituras (codigo);
`);

const sql = {
  insert: db.prepare('INSERT OR IGNORE INTO leituras (id, codigo, ts, origem) VALUES (?, ?, ?, ?)'),
  list: db.prepare('SELECT id, codigo AS code, ts, origem FROM leituras ORDER BY ts ASC'),
  delCode: db.prepare('DELETE FROM leituras WHERE codigo = ?'),
  delAll: db.prepare('DELETE FROM leituras'),
};

const norm = s => String(s || '').trim().toUpperCase().replace(/\s+/g, ' ');

function validar(e) {
  const ok = e && typeof e === 'object' &&
    typeof e.id === 'string' && e.id.length > 0 && e.id.length <= 64 &&
    typeof e.code === 'string' && norm(e.code).length > 0 && norm(e.code).length <= 100 &&
    Number.isFinite(e.ts) && ORIGENS_VALIDAS.includes(e.origem);
  return ok ? { id: e.id, codigo: norm(e.code), ts: Math.trunc(e.ts), origem: e.origem } : null;
}

function autorizado(req) {
  const enviado = Buffer.from(String(req.headers['x-token'] || ''));
  const esperado = Buffer.from(TOKEN);
  return enviado.length === esperado.length && crypto.timingSafeEqual(enviado, esperado);
}

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': CORS_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Token',
  });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let dados = '';
    req.on('data', c => {
      dados += c;
      if (dados.length > 1_000_000) { reject(new Error('corpo grande demais')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(dados ? JSON.parse(dados) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

async function api(req, res, url) {
  const p = url.pathname;
  if (p === '/api/saude') return send(res, 200, { ok: true });
  if (!autorizado(req)) return send(res, 401, { erro: 'senha incorreta' });

  if (p === '/api/leituras' && req.method === 'GET') {
    return send(res, 200, sql.list.all());
  }

  // Aceita uma leitura ou um lote (array). Reenvios são seguros: o id evita duplicidade.
  if (p === '/api/leituras' && req.method === 'POST') {
    const corpo = await lerCorpo(req);
    const lista = (Array.isArray(corpo) ? corpo : [corpo]).map(validar);
    if (!lista.length || lista.length > 500 || lista.some(v => !v)) {
      return send(res, 400, { erro: 'dados inválidos' });
    }
    db.exec('BEGIN');
    try {
      for (const v of lista) sql.insert.run(v.id, v.codigo, v.ts, v.origem);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    return send(res, 200, { ok: true, recebidas: lista.length });
  }

  if (p === '/api/leituras' && req.method === 'DELETE') {
    sql.delAll.run();
    return send(res, 200, { ok: true });
  }

  if (p.startsWith('/api/leituras/') && req.method === 'DELETE') {
    const codigo = norm(decodeURIComponent(p.slice('/api/leituras/'.length)));
    sql.delCode.run(codigo);
    return send(res, 200, { ok: true });
  }

  return send(res, 404, { erro: 'não encontrado' });
}

// Só entrega os arquivos do app (lista fechada, sem navegação por caminho).
const ARQUIVOS = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/manifest.json': ['manifest.json', 'application/manifest+json'],
  '/icon-180.png': ['icon-180.png', 'image/png'],
  '/icon-192.png': ['icon-192.png', 'image/png'],
  '/icon-512.png': ['icon-512.png', 'image/png'],
  '/icon-maskable-512.png': ['icon-maskable-512.png', 'image/png'],
};

function servirArquivo(res, pathname) {
  const item = ARQUIVOS[pathname];
  if (!item) return send(res, 404, { erro: 'não encontrado' });
  res.writeHead(200, { 'Content-Type': item[1], 'Cache-Control': 'no-cache' });
  fs.createReadStream(path.join(ROOT, item[0])).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'OPTIONS') return send(res, 204);
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    return servirArquivo(res, url.pathname);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { erro: 'erro interno' });
  }
});

server.listen(PORT, () => {
  console.log(`Leitor de patrimônio no ar na porta ${PORT}. Banco: ${DB_FILE}`);
});
