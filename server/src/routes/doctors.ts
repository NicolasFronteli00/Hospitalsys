import { Router } from 'express';
import { requireAuth, requireRole } from '../auth';
import { exec, pool, query, withTransaction } from '../db/pool';
import { HttpError, wrap } from '../errors';
import { toDoctorDto } from '../mappers';
import { createDoctor, DOCTOR_SELECT, findDoctor } from '../services/doctors';
import { hashPassword } from '../services/passwords';
import type { DoctorRow } from '../types';
import { toShiftMask } from '../shifts';
import { parseDoctorInput, requireShifts, requireSlotMinutes, requireUnitIndex, requireWeekdays } from '../validation';

export const doctorsRouter = Router();
doctorsRouter.use(requireAuth);

doctorsRouter.get('/', wrap(async (_req, res) => {
  const rows = await query<DoctorRow>(pool, `${DOCTOR_SELECT} ORDER BY u.name`);
  res.json(rows.map(toDoctorDto));
}));

// O PRÓPRIO médico publica a escala (dias, unidade, turno e intervalo). A rota é do perfil "doctor"
// e altera somente o cadastro clínico do usuário logado.
doctorsRouter.put('/me/schedule', requireRole('doctor'), wrap(async (req, res) => {
  const weekdays = requireWeekdays(req.body?.weekdays);
  const unitIndex = requireUnitIndex(req.body?.unitIndex);
  const shifts = requireShifts(req.body?.shifts);
  const slotMinutes = requireSlotMinutes(req.body?.slotMinutes ?? 30);
  const mine = await query<DoctorRow>(pool, `${DOCTOR_SELECT} WHERE d.user_id = ?`, [req.auth!.id]);
  if (!mine.length) throw new HttpError(404, 'Cadastro clínico não encontrado. Peça ao administrador para registrar o médico.');
  await exec(
    pool,
    'UPDATE doctors SET weekdays = ?, unit_index = ?, shift_mask = ?, slot_minutes = ? WHERE user_id = ?',
    [JSON.stringify(weekdays), unitIndex, toShiftMask(shifts), slotMinutes, req.auth!.id],
  );
  res.status(204).end();
}));

// O administrador registra o médico na unidade ativa dele; a escala (dias) fica vazia até o médico publicá-la.
doctorsRouter.post('/', requireRole('admin'), wrap(async (req, res) => {
  const input = parseDoctorInput(req.body ?? {});
  const doctorId = await createDoctor(input, await hashPassword(input.password));
  const doctor = await findDoctor(doctorId);
  res.status(201).json(doctor ? toDoctorDto(doctor) : null);
}));

doctorsRouter.delete('/:id', requireRole('admin'), wrap(async (req, res) => {
  const doctor = await findDoctor(String(req.params.id));
  if (!doctor) throw new HttpError(404, 'Médico não encontrado.');
  await withTransaction(async (conn) => {
    await exec(conn, 'DELETE FROM appointments WHERE doctor_id = ?', [doctor.id]);
    await exec(conn, 'DELETE FROM doctors WHERE id = ?', [doctor.id]);
    await exec(conn, 'DELETE FROM insurances WHERE user_id = ?', [doctor.user_id]);
    await exec(conn, 'DELETE FROM users WHERE id = ?', [doctor.user_id]);
  });
  res.status(204).end();
}));
