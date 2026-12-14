import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

export function localInbox(directory = ".data") {
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(join(directory, "layerkite.sqlite"));
  db.exec(`CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
    message TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  const insert = db.prepare("INSERT INTO inquiries (id,name,email,message) VALUES (?,?,?,?) ON CONFLICT (id) DO NOTHING");
  return {
    save: ({ id, name, email, message }) => insert.run(id, name, email, message),
    list: () => db.prepare("SELECT created_at, name, email, message FROM inquiries ORDER BY created_at DESC").all(),
    close: () => db.close()
  };
}
