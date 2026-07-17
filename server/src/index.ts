import fs from 'fs';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { initDb } from './db/database';
import listsRouter from './routes/lists';
import tasksRouter from './routes/tasks';
import dataRouter from './routes/data';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/lists', listsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/data', dataRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// In production, serve the React build (check multiple possible paths)
const possiblePaths = [
  path.join(__dirname, '..', '..', 'client', 'dist'),   // local dev
  path.join(__dirname, '..', 'client', 'dist'),           // Docker
];
const clientDistPath = possiblePaths.find(p => fs.existsSync(p)) || possiblePaths[0];
console.log(`Serving static files from: ${clientDistPath}`);
app.use(express.static(clientDistPath));

// SPA fallback: all non-API routes serve index.html
app.get('*', (_req, res) => {
  const indexPath = path.join(clientDistPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('Frontend not built. Run: cd client && npm run build');
  }
});

// Initialize database then start server
initDb()
  .then(() => {
    console.log('Database initialized');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

export default app;
