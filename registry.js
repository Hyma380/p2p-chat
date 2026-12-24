const express = require('express');
const app = express();
app.use(express.json());

const ONLINE = new Map();  // name -> { peerId, lastSeen }

// Heartbeat ping — naam + peerId dono save karo
app.post('/ping', (req, res) => {
  const { name, peerId } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  ONLINE.set(name.toLowerCase(), { peerId: peerId || null, lastSeen: Date.now() });
  res.json({ ok: true });
});

// Online list — sirf naam (30 sec se purani entries auto-delete)
app.get('/online', (req, res) => {
  const now = Date.now();
  for (const [name, info] of ONLINE) {
    if (now - info.lastSeen > 30000) ONLINE.delete(name);
  }
  res.json([...ONLINE.keys()]);
});

// Naam se current peer ID fetch karo (dusre se connect hone ke liye)
app.get('/peerid/:name', (req, res) => {
  const info = ONLINE.get(req.params.name.toLowerCase());
  if (!info || !info.peerId) return res.status(404).json({ error: 'not online' });
  res.json({ peerId: info.peerId });
});

// Home page test
app.get('/', (req, res) => res.send('P2P Registry v2 ✅'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Registry running on port ${PORT}`));
