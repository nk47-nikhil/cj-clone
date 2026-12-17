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

// Ensure DB schema & seed exist on startup
const db = getDb();
seedDatabase(db);

app.use('/api', apiRoutes);

app.listen(PORT, () => {
  console.log(`[CJ-Clone Backend] Running on http://localhost:${PORT}`);
});
