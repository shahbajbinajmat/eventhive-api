import { AppError } from "../../utils/app-error.js";
import jwt, { type SignOptions, type Secret } from "jsonwebtoken";
import env from "../../config/env.js";
import { ILogin } from "./auth.interface.js";
import bcrypt from "bcrypt";
import { pool } from "../../config/db.js";
import { ISignup } from "./auth.interface.js";

const signup = async (payload: ISignup) => {
  const { name, email, password, role } = payload;

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword, role || "attendee"],
    );

    return result.rows[0];
  } catch (error) {
    const dbError = error as { code?: string };

    if (dbError.code === "23505") {
      throw new AppError(409, "Email already exists");
    }

    throw error;
  }
};

const login = async (payload: ILogin) => {
  const { email, password } = payload;

  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);

  if (result.rows.length === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = result.rows[0];

  const isPasswordMatched = await bcrypt.compare(password, user.password);

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  const expiresIn = env.jwt_expires_in || "7d";

  const signOptions: SignOptions = {
    expiresIn: expiresIn as NonNullable<SignOptions["expiresIn"]>,
  };

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    env.jwt_secret as Secret,
    signOptions,
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
