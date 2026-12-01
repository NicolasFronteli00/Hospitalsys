import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Lê o arquivo server/.env, se existir (ele é opcional).
try {
  process.loadEnvFile('.env');
} catch {
  /* sem .env: valem os valores padrão */
}

/** Arquivo do banco (SQLite). Caminho relativo à pasta server, a menos que seja absoluto. */
const dbFile = path.resolve(process.cwd(), process.env.DB_FILE ?? 'data/hospitalsys.db');
const dataDir = path.dirname(dbFile);

/** Lê um segredo guardado na pasta de dados ou cria um novo na primeira vez (cada instalação tem o seu). */
function persistedSecret(fileName: string, generate: () => string): string {
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, fileName);
  if (fs.existsSync(file)) {
    const saved = fs.readFileSync(file, 'utf8').trim();
    if (saved) return saved;
  }
  const value = generate();
  fs.writeFileSync(file, `${value}\n`, 'utf8');
  return value;
}

const jwtSecret = process.env.JWT_SECRET || persistedSecret('jwt-secret.txt', () => randomBytes(48).toString('hex'));

/** Código para criar contas de administrador. Pode ser trocado em server/.env (STAFF_AUTH_CODE, mínimo 6 caracteres). */
const DEFAULT_STAFF_AUTH_CODE = 'HOSPITAL2026';
const staffCodeFromEnv = process.env.STAFF_AUTH_CODE?.trim();
const staffAuthCode = staffCodeFromEnv && staffCodeFromEnv.length >= 6 ? staffCodeFromEnv : DEFAULT_STAFF_AUTH_CODE;

export const config = {
  port: Number(process.env.PORT ?? 3333),
  dbFile,
  dataDir,
  jwtSecret,
  staffAuthCode,
};

export const MIN_PASSWORD = 6;
export const UNIT_COUNT = 3;

/** Faixas de atendimento de cada turno: [manhã, tarde]. Os horários são gerados conforme o intervalo do médico. */
export const SHIFT_RANGES = [
  { start: '08:00', end: '12:00' },
  { start: '13:30', end: '17:30' },
] as const;

export const SLOT_MINUTES_OPTIONS = [15, 30, 60] as const;
