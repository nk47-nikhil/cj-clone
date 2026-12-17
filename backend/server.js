import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api.js';
import { getDb } from './db/database.js';
import { seedDatabase } from '../database/seed.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Ensure local SQLite fallback is ready
const db = getDb();
seedDatabase(db);

// Unified /api/query endpoint: proxies to Turso when TURSO_URL/TURSO_TOKEN are set in .env
app.post('/api/query', async (req, res) => {
  const tursoUrl = process.env.TURSO_URL;
  const tursoToken = process.env.TURSO_TOKEN;
  if (!tursoUrl || !tursoToken) {
    return res.status(500).json({ error: 'TURSO_URL and TURSO_TOKEN not configured in .env' });
  }
  const endpoint = tursoUrl.replace('libsql://', 'https://') + '/v2/pipeline';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tursoToken}`
      },
      body: JSON.stringify(req.body)
    });
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

app.use('/api', apiRoutes);

app.listen(PORT, () => {
  console.log(`[CJ-Clone Backend] Running on http://localhost:${PORT}`);
});
