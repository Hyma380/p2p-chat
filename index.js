const express = require('express');
const app = express();

// 👇 ADD THESE 2 LINES, right after creating app:
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json());

const ONLINE = new Map();  // name -> { peerId, lastSeen }

// Heartbeat ping — name + peerId dono save karo
app.post('/ping', (req, res) => {
  const { name, peerId } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  ONLINE.set(name.toLowerCase(), { peerId: peerId || null, lastSeen: Date.now() });
  res.json({ ok: true });
});

// Online list — sirf naam (purane entries hatao)
app.get('/online', (req, res) => {
  const now = Date.now();
  for (const [name, info] of ONLINE) {
    if (now - info.lastSeen > 30000) ONLINE.delete(name);
  }
  res.json([...ONLINE.keys()]);
});

// ✅ Naam se current peer ID fetch karo
app.get('/peerid/:name', (req, res) => {
  const info = ONLINE.get(req.params.name.toLowerCase());
  if (!info || !info.peerId) return res.status(404).json({ error: 'not online' });
  res.json({ peerId: info.peerId });
});

app.get('/', (req, res) => res.send('P2P Registry v2 ✅'));
app.listen(process.env.PORT || 3000);
