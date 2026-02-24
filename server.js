const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const DB_FILE = path.join(__dirname, 'users.json');
const PORT = 3000;

// Initialize users.json if it doesn't exist
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }, null, 2));
}

function readUsers() {
  const data = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(data);
}

function writeUsers(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); }
      catch { resolve({}); }
    });
  });
}

function sendJSON(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  // Serve static files
  if (req.method === 'GET' && pathname === '/') {
    return serveFile(res, path.join(__dirname, 'index.html'), 'text/html');
  }
  if (req.method === 'GET' && pathname === '/index.html') {
    return serveFile(res, path.join(__dirname, 'index.html'), 'text/html');
  }
  if (req.method === 'GET' && pathname === '/dashboard.html') {
    return serveFile(res, path.join(__dirname, 'dashboard.html'), 'text/html');
  }

  // API: Register
  if (req.method === 'POST' && pathname === '/api/register') {
    const body = await parseBody(req);
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return sendJSON(res, 400, { success: false, message: 'All fields are required.' });
    }
    if (password.length < 6) {
      return sendJSON(res, 400, { success: false, message: 'Password must be at least 6 characters.' });
    }

    const db = readUsers();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return sendJSON(res, 409, { success: false, message: 'Email already registered.' });
    }

    const newUser = {
      id: Date.now().toString(),
      name,
      email: email.toLowerCase(),
      password, // In production, hash this!
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeUsers(db);

    return sendJSON(res, 201, { success: true, message: 'Account created successfully!', user: { id: newUser.id, name, email } });
  }

  // API: Login
  if (req.method === 'POST' && pathname === '/api/login') {
    const body = await parseBody(req);
    const { email, password } = body;

    if (!email || !password) {
      return sendJSON(res, 400, { success: false, message: 'Email and password are required.' });
    }

    const db = readUsers();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (!user) {
      return sendJSON(res, 401, { success: false, message: 'Invalid email or password.' });
    }

    return sendJSON(res, 200, { success: true, message: 'Login successful!', user: { id: user.id, name: user.name, email: user.email } });
  }

  // 404
  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`\n✅ Auth server running at http://localhost:${PORT}\n`);
  console.log('Open http://localhost:3000 in your browser\n');
});
