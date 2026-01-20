import { Pool } from "pg";
console.log("DB ENV AT LOAD TIME:", {
  DATABASE_URL: process.env.DATABASE_URL,
  PG_HOST: process.env.PG_HOST,
  PG_USER: process.env.PG_USER,
  PG_DB: process.env.PG_DB,
});

const connectionString = 'postgresql://neondb_owner:npg_9l7gmeKpGakz@ep-weathered-bush-ahprbpiy-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

export const pool = connectionString
  ? new Pool({
      connectionString,
      max: Number(process.env.PG_POOL_MAX) || 10,
      idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS) || 30000,
    })
  : new Pool({
      host: process.env.PG_HOST || "127.0.0.1",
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
