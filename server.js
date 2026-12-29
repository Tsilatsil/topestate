const express = require('express');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const db = new DatabaseSync('topestate.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, role TEXT, salt TEXT, hash TEXT);
  CREATE TABLE IF NOT EXISTS homes_v2 (owner INTEGER, title TEXT, deal TEXT, price TEXT, town TEXT, beds TEXT, description TEXT, phone TEXT);
`);
try {
  db.exec('ALTER TABLE homes_v2 ADD COLUMN image TEXT');
} catch (error) {
  if (!error.message.includes('duplicate column name: image')) throw error;
}

app.use(express.static('public'));
app.use(express.json());

const sessions = new Map(); // who is logged in (cleared on restart)
const scramble = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex');
const tokenOf = (req) => /(?:^|; )sid=(\w+)/.exec(req.headers.cookie || '')?.[1];
const userOf = (req) => sessions.get(tokenOf(req));

function logIn(res, id) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, id);
  res.setHeader('Set-Cookie', `sid=${token}; HttpOnly; SameSite=Strict; Path=/`);
  res.json({ ok: true });
}

app.post('/register', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = req.body.role === 'Agent' ? 'Agent' : 'Landlord';
  if (!email.includes('@') || password.length < 8) {
    return res.status(400).json({ error: 'Use a real email and 8+ character password.' });
  }
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
    return res.status(400).json({ error: 'That email is already registered.' });
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const result = db.prepare('INSERT INTO users (email, role, salt, hash) VALUES (?, ?, ?, ?)')
    .run(email, role, salt, scramble(password, salt));
  logIn(res, result.lastInsertRowid);
});

app.post('/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || scramble(String(req.body.password || ''), user.salt) !== user.hash) {
    return res.status(401).json({ error: 'Wrong email or password.' });
  }
  logIn(res, user.id);
});

app.post('/logout', (req, res) => {
  sessions.delete(tokenOf(req));
  res.json({ ok: true });
});

app.get('/me', (req, res) => res.json({ loggedIn: Boolean(userOf(req)) }));

app.get('/properties', (req, res) => {
  res.json(db.prepare(`SELECT rowid AS id, title, deal, price, town, beds, description, phone, image,
    owner = ? AS mine FROM homes_v2 ORDER BY rowid DESC`).all(userOf(req) || 0));
});

app.post('/properties', (req, res) => {
  if (!userOf(req)) return res.status(401).json({ error: 'Please log in.' });
  const values = ['title', 'deal', 'price', 'town', 'beds', 'description', 'phone', 'image']
    .map((name) => String(req.body[name] || ''));
  db.prepare('INSERT INTO homes_v2 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(userOf(req), ...values);
  res.json({ ok: true });
});

app.delete('/properties/:id', (req, res) => {
  const result = db.prepare('DELETE FROM homes_v2 WHERE rowid = ? AND owner = ?')
    .run(Number(req.params.id), userOf(req) || 0);
  res.status(result.changes ? 200 : 403).json({ ok: Boolean(result.changes) });
});

app.get('/about', (req, res) => {
  res.send(`
    <h1>Your next chapter starts with an address.</h1>
    <p>TopEstate brings property seekers, agents and landlords together in one place.</p>
    <h2>Find it. List it. Move forward.</h2>
    <a href="/">Back home</a>
  `);
});

app.listen(3000, () => console.log('Open http://localhost:3000'));
