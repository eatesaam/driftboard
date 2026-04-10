import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb } from '@/lib/db';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = getDb();
  const id = req.query.id;
  if (req.method === 'GET') {
    const task = db.prepare('SELECT t.*, m.name as assignee_name FROM tasks t LEFT JOIN members m ON t.assignee_id = m.id WHERE t.id = ?').get(id);
    if (!task) return res.status(404).json({ error: 'Not found' });
    return res.json(task);
  }
  if (req.method === 'PUT') {
    const { title, description, status, priority, due_date, assignee_id, position } = req.body;
    const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as any;
    if (!existing) return res.status(404).json({ error: 'Not found' });
    db.prepare('UPDATE tasks SET title=?, description=?, status=?, priority=?, due_date=?, assignee_id=?, position=? WHERE id=?').run(
      title ?? existing.title, description ?? existing.description, status ?? existing.status,
      priority ?? existing.priority, due_date !== undefined ? due_date : existing.due_date,
      assignee_id !== undefined ? assignee_id : existing.assignee_id,
      position ?? existing.position, id
    );
    const task = db.prepare('SELECT t.*, m.name as assignee_name FROM tasks t LEFT JOIN members m ON t.assignee_id = m.id WHERE t.id = ?').get(id);
    return res.json(task);
  }
  if (req.method === 'DELETE') {
    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    return res.status(204).end();
  }
  res.status(405).end();
}