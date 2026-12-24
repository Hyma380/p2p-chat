// registry.js — online users registry
const express = require('express');
const app = express();
app.use(express.json());

// CORS — taaki browser alag domain se request kar sake
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const users = {}; // name -> { seen }

setInterval(() => {
  const now = Date.now();
  for (const n in users) if (now - users[n].seen > 60000) delete users[n];
}, 10000);

app.post('/ping', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'no name' });
  (users[name] = users[name] || { seen: 0 }).seen = Date.now();
  res.json({ ok: true });
});

app.get('/online', (req, res) => {
  const now = Date.now();
  res.json(Object.keys(users).filter(n => now - users[n].seen < 60000));
});

// Render ka port use karo
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log('✅ Registry running on port ' + PORT));
