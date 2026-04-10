import type Database from 'better-sqlite3';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  const BetterSqlite3 = require('better-sqlite3');
  db = new BetterSqlite3('/tmp/driftboard.db');
  db!.pragma('journal_mode = WAL');
  db!.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      avatar_url TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'todo',
      priority TEXT NOT NULL DEFAULT 'medium',
      due_date TEXT,
      position INTEGER NOT NULL DEFAULT 0,
      project_id INTEGER NOT NULL,
      assignee_id INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY (assignee_id) REFERENCES members(id) ON DELETE SET NULL
    );
  `);
  // Seed
  const count = (db!.prepare('SELECT COUNT(*) as c FROM projects').get() as any).c;
  if (count === 0) {
    db!.exec(`
      INSERT INTO members (name, email) VALUES ('Alice Chen', 'alice@example.com');
      INSERT INTO members (name, email) VALUES ('Bob Smith', 'bob@example.com');
      INSERT INTO members (name, email) VALUES ('Carol Wu', 'carol@example.com');
      INSERT INTO projects (name, description) VALUES ('Website Redesign', 'Revamp the company website');
      INSERT INTO projects (name, description) VALUES ('Mobile App', 'Build iOS and Android app');
      INSERT INTO projects (name, description) VALUES ('API Platform', 'Develop public API');
      INSERT INTO tasks (title, status, priority, position, project_id, assignee_id, due_date) VALUES ('Design homepage', 'todo', 'high', 0, 1, 1, '2025-02-15');
      INSERT INTO tasks (title, status, priority, position, project_id, assignee_id, due_date) VALUES ('Setup CMS', 'in_progress', 'medium', 0, 1, 2, '2025-02-20');
      INSERT INTO tasks (title, status, priority, position, project_id, assignee_id) VALUES ('Write copy', 'todo', 'low', 1, 1, 3);
      INSERT INTO tasks (title, status, priority, position, project_id, assignee_id) VALUES ('Deploy staging', 'done', 'high', 0, 1, 1);
      INSERT INTO tasks (title, status, priority, position, project_id, assignee_id) VALUES ('Auth flow', 'todo', 'high', 0, 2, 2);
      INSERT INTO tasks (title, status, priority, position, project_id, assignee_id) VALUES ('Push notifications', 'in_progress', 'medium', 1, 2, 3);
      INSERT INTO tasks (title, status, priority, position, project_id) VALUES ('Rate limiting', 'todo', 'high', 0, 3);
      INSERT INTO tasks (title, status, priority, position, project_id) VALUES ('Documentation', 'in_progress', 'low', 1, 3);
    `);
  }
  return db!;
}