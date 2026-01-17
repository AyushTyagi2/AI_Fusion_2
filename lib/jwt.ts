import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET as string;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

export function createJWT(userId: string) {
  return jwt.sign(
    { sub: userId },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyJWT(token: string) {
  return jwt.verify(token, JWT_SECRET) as {
    sub: string;
    exp: number;
  };
}
