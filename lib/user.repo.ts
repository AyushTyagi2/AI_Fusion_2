import { query } from "@/lib/db";

export interface DbUser {
  id: number;
  uuid: string;
  email: string;
  login_id: string;
  password_hashed: string;
  role: string;
  is_locked: boolean;
  failed_login_attempts: number;
}

export async function findUserByEmail(email: string): Promise<DbUser | null> {
  const result = await query(
    `
    SELECT
      id,
      uuid,
      email,
      login_id,
      password_hashed,
      role,
      is_locked,
      failed_login_attempts
    FROM users
    WHERE email = $1
      AND is_deleted = FALSE
    LIMIT 1
    `,
    [email]
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
}
