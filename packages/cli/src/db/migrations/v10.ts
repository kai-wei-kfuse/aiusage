import type Database from 'better-sqlite3'

export function migrateV10(db: Database.Database): void {
  const columns = db.prepare("PRAGMA table_info('records')").all() as Array<{ name: string }>
  if (!columns.some(column => column.name === 'is_synced_copy')) {
    db.exec(`ALTER TABLE records ADD COLUMN is_synced_copy INTEGER NOT NULL DEFAULT 0`)
  }

  db.exec(`
    UPDATE records
    SET is_synced_copy = 1
    WHERE id IN (SELECT id FROM synced_records);

    CREATE INDEX IF NOT EXISTS idx_records_synced_copy
      ON records(is_synced_copy);

    INSERT INTO schema_version (version) VALUES (10);
  `)
}
