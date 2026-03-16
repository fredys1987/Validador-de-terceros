const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;

const BASE = {
  uat:  'alfauat.dominadigital.com.co',
  prod: 'alfaprod.dominadigital.com.co'
};

// ─── Función para hacer requests HTTPS al servidor de Domina ───────────
function dominaRequest(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch(e) { resolve({ status: res.statusCode, body: { error: data } }); }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

// ─── Servidor HTTP local ───────────────────────────────────────────────
const server = http.createServer(async (req, res) => {

  // Headers CORS para que el navegador acepte las respuestas
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const parsedUrl = url.parse(req.url, true);
  const pathname  = parsedUrl.pathname;

  // ── Servir el archivo HTML principal ──
  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    const file = fs.readFileSync(path.join(__dirname, 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(file);
    return;
  }

  // ── PROXY: Generar Token JWT ──
  // GET /proxy/token?nit=900123456-1&env=uat
  if (req.method === 'GET' && pathname === '/proxy/token') {
    const nit = parsedUrl.query.nit;
    const env = parsedUrl.query.env || 'uat';
    const host = BASE[env] || BASE.uat;

    console.log(`[TOKEN] NIT=${nit} ENV=${env}`);

    try {
      const result = await dominaRequest({
        hostname: host,
        path: `/api/GenerarTokenJWT/${encodeURIComponent(nit)}`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
      });
      res.writeHead(result.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result.body));
    } catch(e) {
      console.error('[TOKEN ERROR]', e.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ codigo: 'ERROR', mensaje: e.message }));
    }
    return;
  }

  // ── PROXY: Consultar Información DIAN ──
  // POST /proxy/consulta?nit=900123456-1&env=uat
  // Body: { tipoIdentificacion, numeroIdentificacion, token }
  if (req.method === 'POST' && pathname === '/proxy/consulta') {
    const nit = parsedUrl.query.nit;
    const env = parsedUrl.query.env || 'uat';
    const host = BASE[env] || BASE.uat;

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body);
        const token   = payload.token;
        const reqBody = JSON.stringify({
          tipoIdentificacion: payload.tipoIdentificacion,
          numeroIdentificacion: payload.numeroIdentificacion
        });

        console.log(`[CONSULTA] ${payload.tipoIdentificacion} ${payload.numeroIdentificacion} ENV=${env}`);

        const result = await dominaRequest({
          hostname: host,
          path: `/api/ConsultaInformacionDIAN/${encodeURIComponent(nit)}`,
          method: 'POST',
          headers: {
            'Content-Type':  'application/json',
            'Accept':        'application/json',
            'Authorization': token,
            'Content-Length': Buffer.byteLength(reqBody)
          }
        }, reqBody);

        res.writeHead(result.status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result.body));
      } catch(e) {
        console.error('[CONSULTA ERROR]', e.message);
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ Estado: 'Error', mensaje: e.message }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║        ConsultaID — Servidor Local                ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  Abre en tu navegador:                            ║`);
  console.log(`║  → http://localhost:${PORT}                          ║`);
  console.log('╚══════════════════════════════════════════════════╝');
  console.log('');
});
