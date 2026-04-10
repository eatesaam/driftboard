import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb } from '@/lib/db';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = getDb();
  const id = req.query.id;
  if (req.method === 'GET') {
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    if (!project) return res.status(404).json({ error: 'Not found' });
    const tasks = db.prepare(`
      SELECT t.*, m.name as assignee_name FROM tasks t LEFT JOIN members m ON t.assignee_id = m.id WHERE t.project_id = ? ORDER BY t.position
    `).all(id);
    return res.json({ ...(project as any), tasks });
  }
  if (req.method === 'PUT') {
    const { name, description } = req.body;
    db.prepare('UPDATE projects SET name = ?, description = ? WHERE id = ?').run(name, description || '', id);
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    return res.json(project);
  }
  if (req.method === 'DELETE') {
    db.prepare('DELETE FROM tasks WHERE project_id = ?').run(id);
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    return res.status(204).end();
  }
  res.status(405).end();
}