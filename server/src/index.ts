import { app } from './app';
import { config } from './config';
import { pool } from './db/pool';
import { ensureSchema } from './db/schema';

async function main() {
  try {
    await ensureSchema(pool); // cria as tabelas na primeira vez (idempotente)
  } catch (error) {
    console.error('Não foi possível preparar o banco de dados:', (error as Error).message);
    process.exit(1);
  }
  // 0.0.0.0: aceita conexões de outros computadores da rede
  app.listen(config.port, '0.0.0.0', () => {
    console.log(`API do Hospital HealthTech rodando em http://localhost:${config.port}`);
    console.log(`Banco de dados (arquivo): ${config.dbFile}`);
    console.log(`Código para criar conta de administrador: ${config.staffAuthCode}`);
  });
}

main();
