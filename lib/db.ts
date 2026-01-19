import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

export const pool = connectionString
  ? new Pool({
      connectionString,
      max: Number(process.env.PG_POOL_MAX) || 10,
      idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS) || 30000,
    })
  : new Pool({
      host: process.env.PG_HOST || "localhost",
      user: process.env.PG_USER || "postgres",
      password: process.env.PG_PASSWORD,
      database: process.env.PG_DB || "mywebapp",
      port: Number(process.env.PG_PORT) || 5432,
      max: Number(process.env.PG_POOL_MAX) || 10,
      idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS) || 30000,
    });

export const query = (text: string, params?: any[]) => pool.query(text, params);

export const queryWithTimeout = async (
  text: string,
  params?: any[],
  timeoutMs: number = Number(process.env.PG_QUERY_TIMEOUT_MS) || 5000
) => {
  return Promise.race<any>([
    pool.query(text, params),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("DB query timeout")), timeoutMs)
    ),
  ]);
};

export default pool;
