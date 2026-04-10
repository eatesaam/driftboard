import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb } from '@/lib/db';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = getDb();
  if (req.method === 'GET') {
    const { project_id } = req.query;
    let q = 'SELECT t.*, m.name as assignee_name FROM tasks t LEFT JOIN members m ON t.assignee_id = m.id';
    const params: any[] = [];
    if (project_id) { q += ' WHERE t.project_id = ?'; params.push(project_id); }
    q += ' ORDER BY t.position';
    return res.json(db.prepare(q).all(...params));
  }
  if (req.method === 'POST') {
    const { title, description, status, priority, due_date, project_id, assignee_id } = req.body;
    const maxPos = (db.prepare('SELECT COALESCE(MAX(position),0) as m FROM tasks WHERE project_id = ? AND status = ?').get(project_id, status || 'todo') as any).m;
    const r = db.prepare('INSERT INTO tasks (title, description, status, priority, due_date, position, project_id, assignee_id) VALUES (?,?,?,?,?,?,?,?)').run(
      title, description || '', status || 'todo', priority || 'medium', due_date || null, maxPos + 1, project_id, assignee_id || null
    );
    const task = db.prepare('SELECT t.*, m.name as assignee_name FROM tasks t LEFT JOIN members m ON t.assignee_id = m.id WHERE t.id = ?').get(r.lastInsertRowid);
    return res.status(201).json(task);
  }
  res.status(405).end();
}