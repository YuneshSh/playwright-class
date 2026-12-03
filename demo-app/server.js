/**
 * Tiny demo application used by every test in this repo.
 *
 * Why a local app instead of a public demo site?
 *  - Tests are deterministic (no third-party downtime, no rate limits).
 *  - It works offline and in CI.
 *  - It shows off the `webServer` option in playwright.config.ts, which is a
 *    popular interview topic ("how do you start your app before tests?").
 *
 * Zero dependencies: only Node's built-in `http`, `fs` and `crypto` modules.
 * Start it manually with:  npm run app   (then open http://localhost:3000)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---- Fake data -------------------------------------------------------------
const USERS = {
  standard_user: { password: 'secret_sauce', name: 'Standard User', role: 'user' },
  admin_user: { password: 'admin_pass', name: 'Admin User', role: 'admin' },
  locked_user: { password: 'secret_sauce', name: 'Locked User', role: 'user', locked: true },
};

const PRODUCTS = [
  { id: 1, name: 'Backpack', price: 29.99, stock: 5 },
  { id: 2, name: 'Bike Light', price: 9.99, stock: 0 },
  { id: 3, name: 'Bolt T-Shirt', price: 15.99, stock: 12 },
  { id: 4, name: 'Fleece Jacket', price: 49.99, stock: 3 },
];

const sessions = new Map(); // token -> username
const todos = new Map(); // id -> { id, title, completed, owner }
let nextTodoId = 1;

// ---- Helpers ---------------------------------------------------------------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
};

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({ __invalid: true });
      }
    });
  });
}

function parseCookies(req) {
  return Object.fromEntries(
    (req.headers.cookie || '')
      .split(';')
      .map((c) => c.trim().split('='))
      .filter(([k]) => k),
  );
}

/** Auth works with either a Bearer token (API clients) or a session cookie (browser). */
function currentUser(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : parseCookies(req).session;
  const username = token && sessions.get(token);
  return username ? { username, ...USERS[username], password: undefined } : null;
}

function serveStatic(req, res, pathname) {
  const file = pathname === '/' ? '/index.html' : pathname;
  const fullPath = path.normalize(path.join(PUBLIC_DIR, file));
  if (!fullPath.startsWith(PUBLIC_DIR)) return sendJson(res, 403, { error: 'Forbidden' });
  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fullPath)] || 'application/octet-stream' });
    res.end(content);
  });
}

// ---- Routes ----------------------------------------------------------------
async function handleApi(req, res, url) {
  const { pathname } = url;
  const method = req.method;

  if (pathname === '/api/health') return sendJson(res, 200, { status: 'ok' });

  if (pathname === '/api/login' && method === 'POST') {
    const { username, password } = await readBody(req);
    const user = USERS[username];
    if (!user || user.password !== password) {
      return sendJson(res, 401, { error: 'Username and password do not match any user' });
    }
    if (user.locked) return sendJson(res, 403, { error: 'Sorry, this user has been locked out' });
    const token = crypto.randomUUID();
    sessions.set(token, username);
    return sendJson(res, 200, { token, user: { username, name: user.name, role: user.role } }, {
      'Set-Cookie': `session=${token}; Path=/; HttpOnly; SameSite=Lax`,
    });
  }

  if (pathname === '/api/logout' && method === 'POST') {
    const token = parseCookies(req).session;
    if (token) sessions.delete(token);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': 'session=; Path=/; Max-Age=0' });
  }

  if (pathname === '/api/me') {
    const user = currentUser(req);
    return user ? sendJson(res, 200, user) : sendJson(res, 401, { error: 'Not authenticated' });
  }

  if (pathname === '/api/products' && method === 'GET') {
    // Optional artificial delay (?delay=ms) to demonstrate auto-waiting.
    const delay = Number(url.searchParams.get('delay') || 0);
    return setTimeout(() => sendJson(res, 200, PRODUCTS), delay);
  }

  if (pathname === '/api/download') {
    res.writeHead(200, {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="report.csv"',
    });
    return res.end('id,name,price\n' + PRODUCTS.map((p) => `${p.id},${p.name},${p.price}`).join('\n'));
  }

  // ---- REST resource used for API testing: /api/todos ---------------------
  if (pathname.startsWith('/api/todos')) {
    const user = currentUser(req);
    if (!user) return sendJson(res, 401, { error: 'Not authenticated' });
    const id = Number(pathname.split('/')[3]);

    if (!id && method === 'GET') {
      return sendJson(res, 200, [...todos.values()].filter((t) => t.owner === user.username));
    }
    if (!id && method === 'POST') {
      const body = await readBody(req);
      if (body.__invalid || typeof body.title !== 'string' || !body.title.trim()) {
        return sendJson(res, 400, { error: '"title" is required' });
      }
      const todo = { id: nextTodoId++, title: body.title.trim(), completed: false, owner: user.username };
      todos.set(todo.id, todo);
      return sendJson(res, 201, todo, { Location: `/api/todos/${todo.id}` });
    }

    const todo = todos.get(id);
    if (!todo || todo.owner !== user.username) return sendJson(res, 404, { error: 'Todo not found' });

    if (method === 'GET') return sendJson(res, 200, todo);
    if (method === 'PUT' || method === 'PATCH') {
      const body = await readBody(req);
      if (typeof body.title === 'string') todo.title = body.title;
      if (typeof body.completed === 'boolean') todo.completed = body.completed;
      return sendJson(res, 200, todo);
    }
    if (method === 'DELETE') {
      todos.delete(id);
      res.writeHead(204);
      return res.end();
    }
  }

  return sendJson(res, 404, { error: 'Unknown endpoint' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    return serveStatic(req, res, url.pathname);
  } catch (e) {
    console.error(e);
    sendJson(res, 500, { error: 'Internal error' });
  }
});

server.listen(PORT, () => console.log(`Demo app running at http://localhost:${PORT}`));
