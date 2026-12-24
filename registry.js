// registry.js — online users registry
// Install:  npm install express
// Run:      node registry.js
const express = require('express');
const app = express();
app.use(express.json());

const users = {}; // name -> { seen }

// Forget anyone silent for 60 seconds
setInterval(() => {
  const now = Date.now();
  for (const n in users) if (now - users[n].seen > 60000) delete users[n];
}, 10000);

// Report ping
app.post('/ping', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'no name' });
  (users[name] = users[name] || { seen: 0 }).seen = Date.now();
  res.json({ ok: true });
});

// Live list of everyone online
app.get('/online', (req, res) => {
  const now = Date.now();
  res.json(Object.keys(users).filter(n => now - users[n].seen < 60000));
});

app.listen(3001, () => console.log('✅ Registry running on http://localhost:3001'));
