import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { requireAuth, requireRole } from '../auth';
import { exec, pool, query } from '../db/pool';
import { HttpError, isDuplicateEntry, wrap } from '../errors';
import { asArray, toAppointmentDto } from '../mappers';
import { findDoctor } from '../services/doctors';
import { slotsForMask, toMinutes } from '../shifts';
import type { AppointmentRow } from '../types';
import { requireDate, requireSlot } from '../validation';

export const appointmentsRouter = Router();
appointmentsRouter.use(requireAuth);

const APPOINTMENT_SELECT = `
  SELECT a.id, a.status, a.confirmed, a.protocol, a.appointment_date AS appt_date,
         a.appointment_time AS appt_time, a.duration_minutes, a.doctor_id,
         u.name AS patient_name, u.cpf AS patient_cpf
  FROM appointments a JOIN users u ON u.id = a.patient_id`;

const SLOT_TAKEN = 'Este horário acabou de ser ocupado. Escolha outro.';

const todayIso = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

async function loadDto(id: string) {
  const rows = await query<AppointmentRow>(pool, `${APPOINTMENT_SELECT} WHERE a.id = ?`, [id]);
  return rows[0] ? toAppointmentDto(rows[0]) : null;
}

/** Valida médico, data (futura e em dia de atendimento) e horário do corpo da requisição. */
async function parseSlot(body: Record<string, unknown>) {
  const doctor = await findDoctor(String(body.doctorId ?? ''));
  if (!doctor) throw new HttpError(404, 'Médico não encontrado.', 'doctorId');
  const date = requireDate(body.date);
  const time = requireSlot(body.time);
  const durationMinutes = doctor.slot_minutes ?? 30;
  if (!slotsForMask(doctor.shift_mask ?? 3, durationMinutes).includes(time)) {
    throw new HttpError(400, 'Este horário está fora do turno de atendimento do médico.', 'time');
  }
  if (date <= todayIso()) throw new HttpError(400, 'Escolha uma data futura.', 'date');
  const weekday = new Date(`${date}T00:00:00`).getDay();
  if (!asArray<number>(doctor.weekdays).includes(weekday)) throw new HttpError(400, 'O médico não atende neste dia.', 'date');
  return { doctorId: doctor.id, date, time, durationMinutes };
}

/** Impede consultas que se sobrepõem (ex.: 09:00 de 60 min e 09:30), mesmo com intervalos diferentes. */
async function assertNoOverlap(
  slot: { doctorId: string; date: string; time: string; durationMinutes: number },
  ignoreId = '',
) {
  const rows = await query<AppointmentRow>(
    pool,
    `SELECT appointment_time AS appt_time, duration_minutes FROM appointments
     WHERE doctor_id = ? AND appointment_date = ? AND status <> 'Cancelados' AND id <> ?`,
    [slot.doctorId, slot.date, ignoreId],
  );
  const start = toMinutes(slot.time);
  const busy = rows.some((r) => {
    const other = toMinutes(r.appt_time);
    return other < start + slot.durationMinutes && start < other + Number(r.duration_minutes);
  });
  if (busy) throw new HttpError(409, SLOT_TAKEN, 'time');
}

async function loadOwned(id: string, patientId: string) {
  const rows = await query<AppointmentRow>(
    pool, 'SELECT id, status FROM appointments WHERE id = ? AND patient_id = ?', [id, patientId],
  );
  if (!rows[0]) throw new HttpError(404, 'Consulta não encontrada.');
  if (rows[0].status !== 'Próximos') throw new HttpError(400, 'Esta consulta não está mais ativa.');
  return rows[0];
}

appointmentsRouter.get('/', wrap(async (req, res) => {
  const { id, role } = req.auth!;
  let where: string;
  const params: unknown[] = [];
  if (role === 'patient') {
    where = 'a.patient_id = ?';
    params.push(id);
  } else if (role === 'doctor') {
    where = 'a.doctor_id = (SELECT id FROM doctors WHERE user_id = ?)';
    params.push(id);
  } else if (role === 'admin') {
    where = '1 = 1';
  } else {
    throw new HttpError(403, 'Você não tem permissão para esta ação.');
  }
  const rows = await query<AppointmentRow>(
    pool, `${APPOINTMENT_SELECT} WHERE ${where} ORDER BY a.appointment_date, a.appointment_time`, params,
  );
  res.json(rows.map(toAppointmentDto));
}));

// Horários já ocupados de um médico em um mês (?month=aaaa-mm). O front esconde esses
// horários e marca como "Lotado" os dias sem vaga.
appointmentsRouter.get('/taken', wrap(async (req, res) => {
  const month = String(req.query.month ?? '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new HttpError(400, 'Mês inválido.', 'month');
  const [year, mm] = month.split('-').map(Number);
  const next = mm === 12 ? `${year + 1}-01-01` : `${year}-${String(mm + 1).padStart(2, '0')}-01`;
  const rows = await query<AppointmentRow>(
    pool,
    `SELECT appointment_date AS appt_date, appointment_time AS appt_time, duration_minutes
     FROM appointments
     WHERE doctor_id = ? AND appointment_date >= ? AND appointment_date < ? AND status <> 'Cancelados'`,
    [String(req.query.doctorId ?? ''), `${month}-01`, next],
  );
  res.json(rows.map((r) => ({ date: String(r.appt_date).slice(0, 10), time: r.appt_time, durationMinutes: Number(r.duration_minutes) })));
}));

appointmentsRouter.post('/', requireRole('patient'), wrap(async (req, res) => {
  const slot = await parseSlot(req.body ?? {});
  await assertNoOverlap(slot);
  const id = randomUUID();
  const protocol = `HS-${100000 + Math.floor(Math.random() * 900000)}`;
  try {
    await exec(
      pool,
      `INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, duration_minutes, protocol)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, req.auth!.id, slot.doctorId, slot.date, slot.time, slot.durationMinutes, protocol],
    );
  } catch (error) {
    if (isDuplicateEntry(error)) throw new HttpError(409, SLOT_TAKEN, 'time');
    throw error;
  }
  res.status(201).json(await loadDto(id));
}));

appointmentsRouter.patch('/:id/reschedule', requireRole('patient'), wrap(async (req, res) => {
  const id = String(req.params.id);
  await loadOwned(id, req.auth!.id);
  const slot = await parseSlot(req.body ?? {});
  await assertNoOverlap(slot, id);
  try {
    await exec(
      pool,
      'UPDATE appointments SET doctor_id = ?, appointment_date = ?, appointment_time = ?, duration_minutes = ? WHERE id = ?',
      [slot.doctorId, slot.date, slot.time, slot.durationMinutes, id],
    );
  } catch (error) {
    if (isDuplicateEntry(error)) throw new HttpError(409, SLOT_TAKEN, 'time');
    throw error;
  }
  res.json(await loadDto(id));
}));

appointmentsRouter.patch('/:id/confirm', requireRole('patient'), wrap(async (req, res) => {
  const id = String(req.params.id);
  await loadOwned(id, req.auth!.id);
  await exec(pool, 'UPDATE appointments SET confirmed = 1 WHERE id = ?', [id]);
  res.json(await loadDto(id));
}));

appointmentsRouter.patch('/:id/cancel', requireRole('patient'), wrap(async (req, res) => {
  const id = String(req.params.id);
  await loadOwned(id, req.auth!.id);
  // slot_lock = NULL libera o horário para outro paciente
  await exec(pool, "UPDATE appointments SET status = 'Cancelados', slot_lock = NULL WHERE id = ?", [id]);
  res.json(await loadDto(id));
}));

appointmentsRouter.delete('/:id', requireRole('admin'), wrap(async (req, res) => {
  await exec(pool, 'DELETE FROM appointments WHERE id = ?', [String(req.params.id)]);
  res.status(204).end();
}));
