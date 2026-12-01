import { Router } from 'express';
import { requireAuth, requireRole } from '../auth';
import { exec, pool, query, withTransaction } from '../db/pool';
import { HttpError, wrap } from '../errors';
import { toStaffDto } from '../mappers';
import { hashPassword } from '../services/passwords';
import { assertUnique, insertUser } from '../services/users';
import type { UserRow } from '../types';
import { requireEmail, requireName, requirePassword, requireUnitIndex } from '../validation';

export const usersRouter = Router();
usersRouter.use(requireAuth, requireRole('admin'));

// Médicos atuam na unidade da escala (doctors.unit_index); recepção/administrador, na unidade do próprio cadastro.
const STAFF_SELECT = `
  SELECT u.id, u.name, u.email, u.role, u.active, COALESCE(d.unit_index, u.unit_index) AS unit_index
  FROM users u LEFT JOIN doctors d ON d.user_id = u.id
  WHERE u.role IN ('doctor','admin','reception')`;

usersRouter.get('/', wrap(async (_req, res) => {
  const rows = await query<UserRow>(pool, `${STAFF_SELECT} ORDER BY u.created_at, u.name`);
  res.json(rows.map(toStaffDto));
}));

usersRouter.post('/', wrap(async (req, res) => {
  const body = req.body ?? {};
  const profile = body.profile;
  if (profile !== 'Recepção' && profile !== 'Administrador') {
    throw new HttpError(400, 'Perfil inválido. Para médicos, use “Registrar médico”.', 'profile');
  }
  const name = requireName(body.name, 'Informe o nome do usuário.');
  const email = requireEmail(body.email);
  const password = requirePassword(body.password);
  // quem cria informa a unidade ativa dele; sem unidade = atua em todas
  const unitIndex = body.unitIndex === undefined || body.unitIndex === null ? null : requireUnitIndex(body.unitIndex);

  const passwordHash = await hashPassword(password);
  const id = await withTransaction(async (conn) => {
    await assertUnique(conn, email);
    return insertUser(conn, { role: profile === 'Administrador' ? 'admin' : 'reception', name, email, passwordHash, unitIndex });
  });
  const rows = await query<UserRow>(pool, `${STAFF_SELECT} AND u.id = ?`, [id]);
  res.status(201).json(toStaffDto(rows[0]));
}));

usersRouter.patch('/:id/toggle', wrap(async (req, res) => {
  const id = String(req.params.id);
  const rows = await query<UserRow>(pool, `${STAFF_SELECT} AND u.id = ?`, [id]);
  const user = rows[0];
  if (!user) throw new HttpError(404, 'Usuário não encontrado.');
  if (user.id === req.auth!.id && user.active) throw new HttpError(400, 'Você não pode desativar o seu próprio acesso.');
  await exec(pool, 'UPDATE users SET active = NOT active WHERE id = ?', [id]);
  res.json(toStaffDto({ ...user, active: user.active ? 0 : 1 }));
}));
