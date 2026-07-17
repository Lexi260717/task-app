import { Router, Request, Response } from 'express';
import { queryAll, queryOne, run } from '../db/database';
import type { CreateTaskDTO, UpdateTaskDTO, ReorderDTO } from '../types';

const router = Router();

// GET tasks with optional filters
router.get('/', (req: Request, res: Response) => {
  try {
    const { listId, status, date } = req.query;

    let sql = 'SELECT * FROM tasks WHERE parent_id IS NULL';
    const params: any[] = [];

    if (listId && listId !== 'all') {
      if (listId === 'inbox') {
        sql += ' AND list_id IS NULL';
      } else {
        sql += ' AND list_id = ?';
        params.push(Number(listId));
      }
    }

    if (status === 'completed') {
      sql += ' AND completed = 1';
    } else if (status === 'active') {
      sql += ' AND completed = 0';
    }

    if (date) {
      sql += ' AND due_date = ?';
      params.push(date);
    }

    sql += ' ORDER BY completed ASC, priority DESC, sort_order ASC, id DESC';

    const tasks = queryAll(sql, params);
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET single task
router.get('/:id', (req: Request, res: Response) => {
  try {
    const task = queryOne('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    const subtasks = queryAll('SELECT * FROM tasks WHERE parent_id = ? ORDER BY sort_order ASC', [req.params.id]);
    res.json({ ...task, subtasks });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// POST create task
router.post('/', (req: Request<{}, {}, CreateTaskDTO>, res: Response) => {
  try {
    const { title, description, priority, due_date, due_time, list_id } = req.body;
    if (!title || !title.trim()) {
      res.status(400).json({ error: 'Title is required' });
      return;
    }

    const listId = list_id ?? null;
    const maxOrderRow = queryOne(
      'SELECT MAX(sort_order) as max_order FROM tasks WHERE list_id IS ?',
      listId !== null ? [listId] : []
    ) as any;
    const nextOrder = (maxOrderRow?.max_order ?? -1) + 1;

    const result = run(
      `INSERT INTO tasks (title, description, priority, due_date, due_time, list_id, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        description || '',
        priority ?? 0,
        due_date ?? null,
        due_time ?? null,
        listId,
        nextOrder,
      ]
    );

    const task = queryOne('SELECT * FROM tasks WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PUT update task
router.put('/:id', (req: Request<{id: string}, {}, UpdateTaskDTO>, res: Response) => {
  try {
    const existing = queryOne('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (!existing) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    const { title, description, completed, priority, due_date, due_time, list_id, sort_order } = req.body;
    const updates: string[] = [];
    const values: any[] = [];

    if (title !== undefined) { updates.push('title = ?'); values.push(title); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (completed !== undefined) { updates.push('completed = ?'); values.push(completed); }
    if (priority !== undefined) { updates.push('priority = ?'); values.push(priority); }
    if (due_date !== undefined) { updates.push('due_date = ?'); values.push(due_date); }
    if (due_time !== undefined) { updates.push('due_time = ?'); values.push(due_time); }
    if (list_id !== undefined) { updates.push('list_id = ?'); values.push(list_id); }
    if (sort_order !== undefined) { updates.push('sort_order = ?'); values.push(sort_order); }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')");
      values.push(req.params.id);
      run(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    const task = queryOne('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// PATCH toggle complete
router.patch('/:id/toggle', (req: Request, res: Response) => {
  try {
    const task = queryOne('SELECT * FROM tasks WHERE id = ?', [req.params.id]) as any;
    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    run(
      "UPDATE tasks SET completed = ?, updated_at = datetime('now') WHERE id = ?",
      [task.completed ? 0 : 1, req.params.id]
    );

    const updated = queryOne('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to toggle task' });
  }
});

// PATCH reorder tasks
router.patch('/reorder', (req: Request<{}, {}, ReorderDTO & { list_id?: number | null }>, res: Response) => {
  try {
    const { ids, list_id } = req.body;
    if (!ids || !Array.isArray(ids)) {
      res.status(400).json({ error: 'ids array is required' });
      return;
    }

    ids.forEach((id, index) => {
      run(
        "UPDATE tasks SET sort_order = ?, list_id = ?, updated_at = datetime('now') WHERE id = ?",
        [index, list_id ?? null, id]
      );
    });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to reorder tasks' });
  }
});

// DELETE task
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const result = run('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
