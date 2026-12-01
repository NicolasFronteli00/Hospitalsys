import { Router } from 'express';
import { requireAuth } from '../auth';
import { exec, pool } from '../db/pool';
import { HttpError, wrap } from '../errors';
import { addInsurance, assertUnique, getUserDto } from '../services/users';
import { onlyDigits, requireEmail, requireName, text } from '../validation';

export const meRouter = Router();
meRouter.use(requireAuth);

meRouter.get('/', wrap(async (req, res) => {
  res.json(await getUserDto(req.auth!.id));
}));

meRouter.put('/', wrap(async (req, res) => {
  const body = req.body ?? {};
  const name = requireName(body.name);
  const email = requireEmail(body.email);
  await assertUnique(pool, email, null, req.auth!.id);
  await exec(pool, 'UPDATE users SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?', [
    name, email, text(body.phone).slice(0, 40), text(body.address).slice(0, 255), req.auth!.id,
  ]);
  res.json(await getUserDto(req.auth!.id));
}));

meRouter.post('/insurances', wrap(async (req, res) => {
  const body = req.body ?? {};
  const operator = text(body.operator);
  const card = onlyDigits(body.cardNumber);
  if (!operator) throw new HttpError(400, 'Informe a operadora do convênio.', 'operator');
  if (card.length < 4) throw new HttpError(400, 'Informe o número da carteirinha (pelo menos 4 dígitos).', 'cardNumber');
  await addInsurance(pool, req.auth!.id, { operator: operator.slice(0, 80), plan: text(body.plan).slice(0, 80), cardLast4: card.slice(-4) });
  res.status(201).json(await getUserDto(req.auth!.id));
}));

meRouter.delete('/insurances/:id', wrap(async (req, res) => {
  await exec(pool, 'DELETE FROM insurances WHERE id = ? AND user_id = ?', [req.params.id, req.auth!.id]);
  res.json(await getUserDto(req.auth!.id));
}));
