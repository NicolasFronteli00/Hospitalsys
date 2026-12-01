import express, { type NextFunction, type Request, type Response } from 'express';
import { pool, query } from './db/pool';
import { HttpError, isDuplicateEntry } from './errors';
import { appointmentsRouter } from './routes/appointments';
import { authRouter } from './routes/auth';
import { doctorsRouter } from './routes/doctors';
import { meRouter } from './routes/me';
import { usersRouter } from './routes/users';

export const app = express();

app.use(express.json({ limit: '100kb' }));
// Dados da API mudam o tempo todo (horários ocupados, consultas): nunca guardar em cache.
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

// Abra http://localhost:3333/api/health para ver se a API e o banco estão respondendo.
app.get('/api/health', async (_req, res) => {
  try {
    await query(pool, 'SELECT 1');
    res.json({ ok: true, database: true });
  } catch {
    res.status(503).json({ ok: false, database: false, error: 'Não foi possível acessar o banco de dados.' });
  }
});
app.use('/api/auth', authRouter);
app.use('/api/me', meRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/users', usersRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' });
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message, field: error.field });
  } else if (isDuplicateEntry(error)) {
    res.status(409).json({ error: 'Já existe um cadastro com estes dados.' });
  } else if (error instanceof SyntaxError) {
    res.status(400).json({ error: 'JSON inválido.' });
  } else {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor.' });
  }
});
