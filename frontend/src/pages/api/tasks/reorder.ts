import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb } from '@/lib/db';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PATCH') return res.status(405).end();
  const db = getDb();
  const { taskId, newStatus, newPosition } = req.body;
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as any;
  if (!task) return res.status(404).json({ error: 'Not found' });
  db.prepare('UPDATE tasks SET status = ?, position = ? WHERE id = ?').run(newStatus, newPosition, taskId);
  // Reindex positions in the target column
  const colTasks = db.prepare('SELECT id FROM tasks WHERE project_id = ? AND status = ? ORDER BY position, id').all(task.project_id, newStatus) as any[];
  colTasks.forEach((t: any, i: number) => db.prepare('UPDATE tasks SET position = ? WHERE id = ?').run(i, t.id));
  const updated = db.prepare('SELECT t.*, m.name as assignee_name FROM tasks t LEFT JOIN members m ON t.assignee_id = m.id WHERE t.project_id = ? ORDER BY t.position').all(task.project_id);
  res.json(updated);
}