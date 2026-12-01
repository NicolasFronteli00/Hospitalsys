import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config';

// O SQLite embutido do Node ainda emite um aviso de "recurso experimental"; escondemos só esse aviso.
const originalEmitWarning = process.emitWarning;
process.emitWarning = ((warning: string | Error, ...args: unknown[]) => {
  const text = typeof warning === 'string' ? warning : warning?.message ?? '';
  if (text.includes('SQLite')) return undefined;
  return (originalEmitWarning as (...a: unknown[]) => void).call(process, warning, ...args);
}) as typeof process.emitWarning;

let DatabaseSync: typeof import('node:sqlite').DatabaseSync;
try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch {
  console.error('Este sistema usa o banco SQLite embutido do Node.js, que exige o Node 22.13 ou mais novo.');
  console.error('Atualize em https://nodejs.org (versão LTS) e abra o sistema de novo.');
  process.exit(1);
}

export interface Row { [column: string]: any }

fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });

/** Conexão única: o SQLite grava direto em um arquivo (sem servidor) e executa uma instrução por vez. */
export const pool = new DatabaseSync(config.dbFile);
pool.exec('PRAGMA foreign_keys = ON');

export type Db = typeof pool;

const toParams = (params: unknown[]): (string | number | null)[] =>
  params.map((p) => (p === undefined || p === null ? null : typeof p === 'boolean' ? Number(p) : (p as string | number)));

export async function query<T extends Row = Row>(db: Db, sql: string, params: unknown[] = []): Promise<T[]> {
  return db.prepare(sql).all(...toParams(params)) as unknown as T[];
}

export async function exec(db: Db, sql: string, params: unknown[] = []): Promise<{ changes: number }> {
  const result = db.prepare(sql).run(...toParams(params));
  return { changes: Number(result.changes) };
}

let transactionQueue: Promise<unknown> = Promise.resolve();

/**
 * Executa `work` dentro de uma transação. As transações entram em fila (uma por vez).
 * Dentro de `work` use apenas consultas ao banco: nada de tarefas lentas (como gerar hash de senha),
 * para que nenhuma outra requisição rode no meio da transação.
 */
export function withTransaction<T>(work: (conn: Db) => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    pool.exec('BEGIN');
    try {
      const result = await work(pool);
      pool.exec('COMMIT');
      return result;
    } catch (error) {
      try {
        pool.exec('ROLLBACK');
      } catch {
        /* nada a desfazer */
      }
      throw error;
    }
  };
  const next = transactionQueue.then(run, run);
  transactionQueue = next.catch(() => undefined);
  return next;
}
