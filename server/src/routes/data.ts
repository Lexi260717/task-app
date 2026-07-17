import { Router, Request, Response } from 'express';
import { queryAll } from '../db/database';

const router = Router();

// Get all table names
router.get('/tables', (_req: Request, res: Response) => {
  try {
    const tables = queryAll(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    );
    res.json(tables.map((t: any) => t.name));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tables' });
  }
});

// Get table schema
router.get('/:table/schema', (req: Request, res: Response) => {
  try {
    const { table } = req.params;
    const columns = queryAll(`PRAGMA table_info(${table})`);
    if (columns.length === 0) {
      res.status(404).json({ error: `Table "${table}" not found` });
      return;
    }
    res.json(columns);
  } catch (err) {
    res.status(500).json({ error: `Failed to fetch schema for ${req.params.table}` });
  }
});

// Get all rows from a table
router.get('/:table', (req: Request, res: Response) => {
  try {
    const { table } = req.params;
    // Whitelist to prevent SQL injection
    const allowedTables = ['tasks', 'lists'];
    if (!allowedTables.includes(table)) {
      res.status(400).json({ error: 'Invalid table name' });
      return;
    }
    const rows = queryAll(`SELECT * FROM ${table}`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: `Failed to fetch data from ${req.params.table}` });
  }
});

export default router;
