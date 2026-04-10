import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb } from '@/lib/db';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = getDb();
  const id = req.query.id;
  const total = (db.prepare('SELECT COUNT(*) as c FROM tasks WHERE project_id = ?').get(id) as any).c;
  const done = (db.prepare("SELECT COUNT(*) as c FROM tasks WHERE project_id = ? AND status = 'done'").get(id) as any).c;
  const inProgress = (db.prepare("SELECT COUNT(*) as c FROM tasks WHERE project_id = ? AND status = 'in_progress'").get(id) as any).c;
  const todo = (db.prepare("SELECT COUNT(*) as c FROM tasks WHERE project_id = ? AND status = 'todo'").get(id) as any).c;
  res.json({ total, done, in_progress: inProgress, todo, percent: total > 0 ? Math.round((done / total) * 100) : 0 });
}