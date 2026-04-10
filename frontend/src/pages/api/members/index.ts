import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb } from '@/lib/db';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = getDb();
  if (req.method === 'GET') {
    return res.json(db.prepare('SELECT * FROM members ORDER BY name').all());
  }
  if (req.method === 'POST') {
    const { name, email, avatar_url } = req.body;
    const r = db.prepare('INSERT INTO members (name, email, avatar_url) VALUES (?, ?, ?)').run(name, email, avatar_url || '');
    return res.status(201).json(db.prepare('SELECT * FROM members WHERE id = ?').get(r.lastInsertRowid));
  }
  res.status(405).end();
}