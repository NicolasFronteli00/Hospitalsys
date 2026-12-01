import fs from 'node:fs';
import path from 'node:path';
import { exec, type Db } from './pool';

/** Lê sql/schema.sql (caminho relativo à pasta server) e devolve um comando SQL por item. */
function loadSchemaStatements(): string[] {
  const file = path.resolve(process.cwd(), 'sql/schema.sql');
  const sql = fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');
  return sql.split(';').map((statement) => statement.trim()).filter(Boolean);
}

/** Cria as tabelas que ainda não existem. Pode ser executada várias vezes. */
export async function ensureSchema(db: Db): Promise<void> {
  for (const statement of loadSchemaStatements()) await exec(db, statement);
}
