import bcrypt from 'bcryptjs';

/** Gera o hash da senha. Faça antes de abrir uma transação (é uma tarefa lenta). */
export const hashPassword = (password: string): Promise<string> => bcrypt.hash(password, 10);
