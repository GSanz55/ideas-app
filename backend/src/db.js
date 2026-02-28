import pg from 'pg';
import initSqlJs from 'sql.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { randomUUID } from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));

const useSqlite = !process.env.DATABASE_URL || process.env.DATABASE_URL.startsWith('sqlite:');
const sqlitePath = process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('sqlite:')
  ? process.env.DATABASE_URL.replace('sqlite:', '').trim() || './data.sqlite'
  : join(__dirname, '..', 'data.sqlite');

let pool;
let sqliteDb;
let sqliteReady = null;

function rowToIdea(row) {
  return {
    id: row.id,
    titulo: row.titulo,
    descripcion: row.descripcion || '',
    estado: row.estado,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

if (useSqlite) {
  sqliteReady = (async () => {
    const SQL = await initSqlJs();
    if (existsSync(sqlitePath)) {
      const buf = readFileSync(sqlitePath);
      sqliteDb = new SQL.Database(buf);
    } else {
      sqliteDb = new SQL.Database();
      sqliteDb.run(`
        CREATE TABLE ideas (
          id TEXT PRIMARY KEY,
          titulo TEXT NOT NULL,
          descripcion TEXT NOT NULL DEFAULT '',
          estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en progreso', 'hecha')),
          created_at TEXT DEFAULT (datetime('now')),
          updated_at TEXT DEFAULT (datetime('now'))
        )
      `);
      saveSqlite();
    }
    console.log('Using SQLite at', sqlitePath);
  })();
} else {
  const { Pool } = pg;
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  console.log('Using PostgreSQL');
}

function saveSqlite() {
  if (sqliteDb && sqlitePath) {
    const data = sqliteDb.export();
    const buf = Buffer.from(data);
    writeFileSync(sqlitePath, buf);
  }
}

export async function getIdeas() {
  if (useSqlite) {
    await sqliteReady;
    const stmt = sqliteDb.prepare('SELECT id, titulo, descripcion, estado, created_at, updated_at FROM ideas ORDER BY created_at DESC');
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows.map(rowToIdea);
  }
  const { rows } = await pool.query(
    'SELECT id, titulo, descripcion, estado, created_at, updated_at FROM ideas ORDER BY created_at DESC'
  );
  return rows;
}

export async function createIdea({ titulo, descripcion, estado = 'pendiente' }) {
  const id = randomUUID();
  const now = new Date().toISOString();
  if (useSqlite) {
    await sqliteReady;
    sqliteDb.run(
      'INSERT INTO ideas (id, titulo, descripcion, estado, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, titulo, descripcion || '', estado, now, now]
    );
    saveSqlite();
    return rowToIdea({ id, titulo, descripcion: descripcion || '', estado, created_at: now, updated_at: now });
  }
  const { rows } = await pool.query(
    `INSERT INTO ideas (id, titulo, descripcion, estado)
     VALUES ($1, $2, $3, $4)
     RETURNING id, titulo, descripcion, estado, created_at, updated_at`,
    [id, titulo, descripcion || '', estado]
  );
  return rows[0];
}

export async function updateIdea(id, { titulo, descripcion, estado }) {
  if (useSqlite) {
    await sqliteReady;
    const updates = [];
    const params = [];
    if (titulo !== undefined) { updates.push('titulo = ?'); params.push(titulo); }
    if (descripcion !== undefined) { updates.push('descripcion = ?'); params.push(descripcion); }
    if (estado !== undefined) { updates.push('estado = ?'); params.push(estado); }
    if (updates.length === 0) {
      const stmt = sqliteDb.prepare('SELECT * FROM ideas WHERE id = ?');
      stmt.bind([id]);
      if (!stmt.step()) { stmt.free(); return null; }
      const row = stmt.getAsObject();
      stmt.free();
      return rowToIdea(row);
    }
    updates.push("updated_at = datetime('now')");
    params.push(id);
    sqliteDb.run(`UPDATE ideas SET ${updates.join(', ')} WHERE id = ?`, params);
    saveSqlite();
    const stmt = sqliteDb.prepare('SELECT * FROM ideas WHERE id = ?');
    stmt.bind([id]);
    const found = stmt.step();
    const row = found ? stmt.getAsObject() : null;
    stmt.free();
    return row ? rowToIdea(row) : null;
  }
  const updates = ['updated_at = NOW()'];
  const values = [];
  let i = 1;
  if (titulo !== undefined) { updates.push(`titulo = $${i++}`); values.push(titulo); }
  if (descripcion !== undefined) { updates.push(`descripcion = $${i++}`); values.push(descripcion); }
  if (estado !== undefined) { updates.push(`estado = $${i++}`); values.push(estado); }
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE ideas SET ${updates.join(', ')} WHERE id = $${i} RETURNING id, titulo, descripcion, estado, created_at, updated_at`,
    values
  );
  return rows[0] || null;
}

export async function deleteIdea(id) {
  if (useSqlite) {
    await sqliteReady;
    const stmt = sqliteDb.prepare('DELETE FROM ideas WHERE id = ?');
    stmt.run([id]);
    const deleted = sqliteDb.getRowsModified() > 0;
    stmt.free();
    saveSqlite();
    return deleted;
  }
  const { rowCount } = await pool.query('DELETE FROM ideas WHERE id = $1', [id]);
  return rowCount > 0;
}

export default useSqlite ? { getIdeas, createIdea, updateIdea, deleteIdea } : pool;
