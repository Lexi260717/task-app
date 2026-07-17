import { Router, Request, Response } from 'express';
import { queryAll, queryOne, run } from '../db/database';
import type { CreateListDTO, UpdateListDTO, ReorderDTO } from '../types';

const router = Router();

// GET all lists
router.get('/', (_req: Request, res: Response) => {
  try {
    const lists = queryAll(
      'SELECT l.*, (SELECT COUNT(*) FROM tasks WHERE list_id = l.id AND completed = 0) as task_count FROM lists l ORDER BY l.sort_order ASC, l.id ASC'
    );
    res.json(lists);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch lists' });
  }
});

// GET single list
router.get('/:id', (req: Request, res: Response) => {
  try {
    const list = queryOne('SELECT * FROM lists WHERE id = ?', [req.params.id]);
    if (!list) {
      res.status(404).json({ error: 'List not found' });
      return;
    }
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch list' });
  }
});

// POST create list
router.post('/', (req: Request<{}, {}, CreateListDTO>, res: Response) => {
  try {
    const { name, color } = req.body;
    if (!name || !name.trim()) {
      res.status(400).json({ error: 'Name is required' });
      return;
    }

    const maxOrderList = queryOne('SELECT MAX(sort_order) as max_order FROM lists');
    const nextOrder = ((maxOrderList as any)?.max_order ?? -1) + 1;

    const result = run(
      'INSERT INTO lists (name, color, sort_order) VALUES (?, ?, ?)',
      [name.trim(), color || '#3B82F6', nextOrder]
    );

    const list = queryOne('SELECT * FROM lists WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create list' });
  }
});

// PUT update list
router.put('/:id', (req: Request<{id: string}, {}, UpdateListDTO>, res: Response) => {
  try {
    const existing = queryOne('SELECT * FROM lists WHERE id = ?', [req.params.id]);
    if (!existing) {
      res.status(404).json({ error: 'List not found' });
      return;
    }

    const { name, color, sort_order } = req.body;
    const updates: string[] = [];
    const values: any[] = [];

    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (color !== undefined) { updates.push('color = ?'); values.push(color); }
    if (sort_order !== undefined) { updates.push('sort_order = ?'); values.push(sort_order); }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')");
      values.push(req.params.id);
      run(`UPDATE lists SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    const list = queryOne('SELECT * FROM lists WHERE id = ?', [req.params.id]);
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update list' });
  }
});

// DELETE list
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const result = run('DELETE FROM lists WHERE id = ?', [req.params.id]);
    if (result.changes === 0) {
      res.status(404).json({ error: 'List not found' });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete list' });
  }
});

// PATCH reorder lists
router.patch('/reorder', (req: Request<{}, {}, ReorderDTO>, res: Response) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids)) {
      res.status(400).json({ error: 'ids array is required' });
      return;
    }

    ids.forEach((id, index) => {
      run(
        "UPDATE lists SET sort_order = ?, updated_at = datetime('now') WHERE id = ?",
        [index, id]
      );
    });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to reorder lists' });
  }
});

export default router;
