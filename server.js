const express = require('express');   // load Express
const app = express();                // create your app

app.use(express.static('public'));    // serve files from the public folder
app.get('/about', (req, res) => {
  res.send(`
    <h1>Your next chapter of life starts with an address.</h1>
    <p>TopEstate brings property seekers, agents and landlords together in one place.</p>
    <p>Looking for a room, a family home or space for your business? We got you covered,search by town and price, then contact the lister yourself.</p>
    <p>Have a property to rent or sell? Put it where people are looking.</p>
    <h2>Find it. List it. Move forward.</h2>
  `);
});
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('topestate.db');   // creates the file
db.exec('CREATE TABLE IF NOT EXISTS properties (title TEXT, deal TEXT, price TEXT)');

app.use(express.json());   // lets the server read sent data

app.get('/properties', (req, res) => {    // send all properties
  res.json(db.prepare('SELECT * FROM properties').all());
});

app.post('/properties', (req, res) => {   // save a new one
  const { title, deal, price } = req.body;
  db.prepare('INSERT INTO properties VALUES (?, ?, ?)').run(title, deal, price);
  res.json({ title, deal, price });
});
app.listen(3000, () => {              // start waiting for visitors
  console.log('Open http://localhost:3000');
});