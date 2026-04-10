import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb } from '@/lib/db';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = getDb();
  if (req.method === 'GET') {
    const projects = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
    return res.json(projects);
  }
  if (req.method === 'POST') {
    const { name, description } = req.body;
    const r = db.prepare('INSERT INTO projects (name, description) VALUES (?, ?)').run(name, description || '');
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(r.lastInsertRowid);
    return res.status(201).json(project);
  }
  res.status(405).end();
}