const express = require('express');
const app = express();

// CORS — must be before all routes
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json());

// stores: { name: peerId }
const online = {};

// cleanup users not seen in 45 seconds
setInterval(() => {
  for (const name in online) {
    if (Date.now() - online[name].lastSeen > 45000) delete online[name];
  }
}, 15000);

app.get('/ping', (req, res) => res.send('P2P Registry v2 ✅'));

app.post('/ping', (req, res) => {
  const { name, peerId } = req.body || {};
  if (!name || !peerId) return res.status(400).json({ error: 'name and peerId required' });
  online[name.toLowerCase()] = { peerId, lastSeen: Date.now() };
  res.json({ ok: true });
});

app.get('/online', (req, res) => {
  res.json(Object.keys(online));
});

app.get('/peerid/:name', (req, res) => {
  const u = online[req.params.name.toLowerCase()];
  if (!u) return res.status(404).json({ error: 'not online' });
  res.json({ peerId: u.peerId });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Registry v2 running on port ' + PORT));
