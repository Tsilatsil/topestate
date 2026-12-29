const express = require('express');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const db = new DatabaseSync('topestate.db');
db.exec('CREATE TABLE IF NOT EXISTS homes (title TEXT, deal TEXT, price TEXT, town TEXT, beds TEXT, description TEXT, phone TEXT)');

app.use(express.static('public'));
app.use(express.json());

app.get('/about', (req, res) => {
  res.send(`
    <h1>Your next chapter starts with an address.</h1>
    <p>TopEstate brings property seekers, agents and landlords together in one place.</p>
    <h2>Find it. List it. Move forward.</h2>
    <a href="/">Back home</a>
  `);
});

// read all properties
app.get('/properties', (req, res) => {
  res.json(db.prepare('SELECT rowid AS id, * FROM homes ORDER BY rowid DESC').all());
});

// save a new property
app.post('/properties', (req, res) => {
  const { title, deal, price, town, beds, description, phone } = req.body;
  if (!title || !price || !town || !phone) {
    return res.status(400).json({ error: 'Please fill in all the fields.' });
  }
  const result = db.prepare('INSERT INTO homes VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(title, deal, price, town, beds, description, phone);
  res.json({ id: result.lastInsertRowid, ...req.body });
});

// delete one property
app.delete('/properties/:id', (req, res) => {
  db.prepare('DELETE FROM homes WHERE rowid = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

app.listen(3000, () => console.log('Open http://localhost:3000'));
