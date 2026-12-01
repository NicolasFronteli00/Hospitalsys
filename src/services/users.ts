import { randomUUID } from 'node:crypto';
import { exec, pool, query, type Db, type Row } from '../db/pool';
import { HttpError } from '../errors';
import { toUserDto } from '../mappers';
import type { InsuranceRow, Role, UserRow } from '../types';

interface NewUser {
  role: Role;
  name: string;
  email: string;
  /** hash gerado por hashPassword() */
  passwordHash: string;
  cpf?: string | null;
  birthDate?: string | null;
  phone?: string;
  address?: string;
  /** só recepção/administrador; null = todas as unidades */
  unitIndex?: number | null;
}

/** Garante e-mail (e CPF/SUS, se informado) únicos. `ignoreId` permite editar o próprio cadastro. */
export async function assertUnique(db: Db, email: string, cpf?: string | null, ignoreId?: string): Promise<void> {
  const rows = await query<Row>(
    db,
    'SELECT email, cpf FROM users WHERE (email = ? OR (cpf IS NOT NULL AND cpf = ?)) AND id <> ?',
    [email, cpf ?? '', ignoreId ?? ''],
  );
  if (rows.some((r) => r.email === email)) throw new HttpError(409, 'Já existe uma conta com este e-mail.', 'email');
  if (cpf && rows.some((r) => r.cpf === cpf)) throw new HttpError(409, 'Já existe uma conta com este CPF/SUS.', 'document');
}

export async function insertUser(db: Db, user: NewUser): Promise<string> {
  const id = randomUUID();
  await exec(
    db,
    `INSERT INTO users (id, role, name, email, cpf, birth_date, phone, address, password_hash, unit_index)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, user.role, user.name, user.email, user.cpf ?? null, user.birthDate ?? null, user.phone ?? '', user.address ?? '', user.passwordHash, user.unitIndex ?? null],
  );
  return id;
}

export async function addInsurance(
  db: Db, userId: string, insurance: { operator: string; plan: string; cardLast4: string },
): Promise<void> {
  await exec(
    db,
    'INSERT INTO insurances (id, user_id, operator_name, plan, card_last4) VALUES (?, ?, ?, ?, ?)',
    [randomUUID(), userId, insurance.operator, insurance.plan, insurance.cardLast4],
  );
}

export async function getUserDto(id: string, db: Db = pool) {
  const users = await query<UserRow>(db, 'SELECT * FROM users WHERE id = ?', [id]);
  if (!users[0]) throw new HttpError(404, 'Usuário não encontrado.');
  const insurances = await query<InsuranceRow>(db, 'SELECT * FROM insurances WHERE user_id = ? ORDER BY operator_name', [id]);
  return toUserDto(users[0], insurances);
}
