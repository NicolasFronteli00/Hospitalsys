import { randomUUID } from 'node:crypto';
import { exec, pool, query, withTransaction, type Db } from '../db/pool';
import { HttpError } from '../errors';
import { toShiftMask } from '../shifts';
import type { DoctorInput, DoctorRow } from '../types';
import { assertUnique, insertUser } from './users';

export const DOCTOR_SELECT = `
  SELECT d.id, d.user_id, u.name, d.specialty, d.crm, d.available_today, d.unit_index,
         d.shift_mask, d.slot_minutes, d.weekdays, d.accepted_insurers
  FROM doctors d JOIN users u ON u.id = d.user_id`;

export async function findDoctor(id: string, db: Db = pool): Promise<DoctorRow | undefined> {
  const rows = await query<DoctorRow>(db, `${DOCTOR_SELECT} WHERE d.id = ?`, [id]);
  return rows[0];
}

const withPrefix = (name: string): string => (/^Dra?\.\s/.test(name) ? name : `Dr. ${name}`);

/** Cria o usuário (perfil médico) e o cadastro clínico na mesma transação. */
export async function createDoctor(input: DoctorInput, passwordHash: string): Promise<string> {
  return withTransaction(async (conn) => {
    await assertUnique(conn, input.email);
    const crmTaken = await query<DoctorRow>(conn, 'SELECT id FROM doctors WHERE crm = ?', [input.crm]);
    if (crmTaken.length) throw new HttpError(409, 'Já existe um médico com este CRM.', 'crm');

    const userId = await insertUser(conn, {
      role: 'doctor', name: withPrefix(input.name), email: input.email, passwordHash,
    });
    const doctorId = randomUUID();
    await exec(
      conn,
      `INSERT INTO doctors (id, user_id, specialty, crm, unit_index, accepted_insurers)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [doctorId, userId, input.specialty, input.crm, input.unitIndex, JSON.stringify(input.acceptedInsurers)],
    );
    return doctorId;
  });
}
