import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { config } from './config';
import { pool, query, type Row } from './db/pool';
import { HttpError, wrap } from './errors';
import type { AuthUser, Role } from './types';

declare global {
  namespace Express {
    interface Request {
      auth?: AuthUser;
    }
  }
}

export const signToken = (user: AuthUser): string => jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, { expiresIn: '8h' });

/** Valida o token e confere no banco se o usuário ainda existe e está ativo. */
export const requireAuth: RequestHandler = wrap(async (req, _res, next) => {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  let payload: AuthUser;
  try {
    payload = jwt.verify(token, config.jwtSecret) as AuthUser;
  } catch {
    throw new HttpError(401, 'Sessão expirada. Entre novamente.');
  }
  const rows = await query<Row>(pool, 'SELECT role, active FROM users WHERE id = ?', [payload.id]);
  if (!rows[0] || !rows[0].active) throw new HttpError(401, 'Sessão expirada. Entre novamente.');
  req.auth = { id: payload.id, role: rows[0].role as Role };
  next();
});

export const requireRole = (...roles: Role[]): RequestHandler => (req, _res, next) => {
  if (req.auth && roles.includes(req.auth.role)) return next();
  next(new HttpError(403, 'Você não tem permissão para esta ação.'));
};
