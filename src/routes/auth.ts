import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { signToken } from '../auth';
import { pool, query, withTransaction } from '../db/pool';
import { HttpError, wrap } from '../errors';
import { hashPassword } from '../services/passwords';
import { addInsurance, assertUnique, getUserDto, insertUser } from '../services/users';
import type { UserRow } from '../types';
import {
  normalizeEmail, onlyDigits, optionalDate, requireAuthCode, requireDocument,
  requireEmail, requireName, requirePassword, text,
} from '../validation';

export const authRouter = Router();

authRouter.post('/login', wrap(async (req, res) => {
  const identifier = text(req.body?.identifier);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!identifier || !password) throw new HttpError(400, 'Informe seu e-mail, CPF ou cartão do SUS e a senha.');

  const byEmail = identifier.includes('@');
  const rows = await query<UserRow>(
    pool,
    `SELECT * FROM users WHERE ${byEmail ? 'email' : 'cpf'} = ? LIMIT 1`,
    [byEmail ? normalizeEmail(identifier) : onlyDigits(identifier)],
  );
  const user = rows[0];
  // mesma mensagem para usuário inexistente e senha errada (não revela quais contas existem)
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'E-mail/CPF ou senha incorretos.');
  }
  if (!user.active) throw new HttpError(403, 'Este acesso está desativado. Procure o administrador.');
  if (user.role === 'reception') throw new HttpError(403, 'O perfil Recepção ainda não possui portal neste protótipo.');
  if (user.role === 'doctor') {
    const clinical = await query<UserRow>(pool, 'SELECT id FROM doctors WHERE user_id = ?', [user.id]);
    if (!clinical.length) {
      throw new HttpError(403, 'Cadastro clínico não encontrado. Peça ao administrador para registrar o médico.');
    }
  }
  res.json({ token: signToken({ id: user.id, role: user.role }), user: await getUserDto(user.id) });
}));

authRouter.post('/register/patient', wrap(async (req, res) => {
  const body = req.body ?? {};
  const name = requireName(body.name);
  const cpf = requireDocument(body.document);
  const email = requireEmail(body.email);
  const password = requirePassword(body.password);
  const withInsurance = body.coverage === 'Convênio';
  const insurer = text(body.insurer);
  const card = onlyDigits(body.cardNumber);
  if (withInsurance && !insurer) throw new HttpError(400, 'Informe a operadora do convênio.', 'insurer');
  if (withInsurance && card.length < 4) {
    throw new HttpError(400, 'Informe o número da carteirinha (pelo menos 4 dígitos).', 'cardNumber');
  }

  const passwordHash = await hashPassword(password);
  const id = await withTransaction(async (conn) => {
    await assertUnique(conn, email, cpf);
    const userId = await insertUser(conn, {
      role: 'patient', name, email, passwordHash, cpf,
      birthDate: optionalDate(body.birthDate), phone: text(body.phone).slice(0, 40),
    });
    if (withInsurance) await addInsurance(conn, userId, { operator: insurer, plan: '', cardLast4: card.slice(-4) });
    return userId;
  });
  res.status(201).json({ token: signToken({ id, role: 'patient' }), user: await getUserDto(id) });
}));

authRouter.post('/register/admin', wrap(async (req, res) => {
  const body = req.body ?? {};
  requireAuthCode(body.authCode);
  const name = requireName(body.name);
  const email = requireEmail(body.email);
  const password = requirePassword(body.password);

  const passwordHash = await hashPassword(password);
  const id = await withTransaction(async (conn) => {
    await assertUnique(conn, email);
    return insertUser(conn, { role: 'admin', name, email, passwordHash });
  });
  res.status(201).json({ token: signToken({ id, role: 'admin' }), user: await getUserDto(id) });
}));
