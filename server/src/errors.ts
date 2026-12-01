import type { NextFunction, Request, RequestHandler, Response } from 'express';

export class HttpError extends Error {
  constructor(public status: number, message: string, public field?: string) {
    super(message);
  }
}

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/** Encaminha erros de handlers async para o middleware de erro do Express 4. */
export const wrap = (handler: AsyncHandler): RequestHandler => (req, res, next) => {
  handler(req, res, next).catch(next);
};

/** Violação de chave única (e-mail, CPF, CRM, horário já ocupado). */
export const isDuplicateEntry = (error: unknown): boolean =>
  error instanceof Error && /UNIQUE constraint failed/i.test(error.message);
