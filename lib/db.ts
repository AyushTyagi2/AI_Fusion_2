import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  host: "localhost",
  user: "postgres",
  password: process.env.PG_PASSWORD,
  database: "aims",
  port: Number(process.env.PG_PORT) || 5432,
});

export const query = (text: string, params?: any[]) =>
  pool.query(text, params);

export default pool;
