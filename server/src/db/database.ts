import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import fs from 'fs';
import path from 'path';

// Use persistent volume path in production (Fly.io), local data dir for dev
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'task-app.db');

let db: SqlJsDatabase;

// Ensure data directory exists
function ensureDataDir(): void {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

// Save database to disk
function saveDb(): void {
  ensureDataDir();
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

// Initialize database
export async function initDb(): Promise<SqlJsDatabase> {
  ensureDataDir();

  const SQL = await initSqlJs();

  // Load existing database or create new
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON');

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS lists (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      color       TEXT DEFAULT '#3B82F6',
      sort_order  INTEGER DEFAULT 0,
      created_at  TEXT DEFAULT (datetime('now')),
      updated_at  TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      title        TEXT NOT NULL,
      description  TEXT DEFAULT '',
      completed    INTEGER DEFAULT 0,
      priority     INTEGER DEFAULT 0,
      due_date     TEXT,
      due_time     TEXT,
      list_id      INTEGER DEFAULT NULL,
      parent_id    INTEGER DEFAULT NULL,
      sort_order   INTEGER DEFAULT 0,
      created_at   TEXT DEFAULT (datetime('now')),
      updated_at   TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE SET NULL,
      FOREIGN KEY (parent_id) REFERENCES tasks(id) ON DELETE CASCADE
    )
  `);

  // Insert default list if none exist
  const count = db.exec('SELECT COUNT(*) as cnt FROM lists');
  if (count.length === 0 || (count[0].values[0] as number[])[0] === 0) {
    db.run(
      "INSERT OR IGNORE INTO lists (id, name, color, sort_order) VALUES (1, '收集箱', '#6B7280', 0)"
    );
  }

  saveDb();
  return db;
}

export function getDb(): SqlJsDatabase {
  if (!db) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return db;
}

export function persistDb(): void {
  saveDb();
}

// Helper: run a query and return all rows as objects
export function queryAll(sql: string, params: any[] = []): any[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  const rows: any[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// Helper: run a query and return first row
export function queryOne(sql: string, params: any[] = []): any | undefined {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : undefined;
}

// Helper: run a statement (INSERT/UPDATE/DELETE)
export function run(sql: string, params: any[] = []): { changes: number; lastInsertRowid: number } {
  const db = getDb();
  db.run(sql, params);
  const lastId = (db.exec('SELECT last_insert_rowid() as id')[0]?.values[0] as number[])?.[0] ?? 0;
  const changes = db.getRowsModified();
  persistDb();
  return { changes, lastInsertRowid: lastId };
}
