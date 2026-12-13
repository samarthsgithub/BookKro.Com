import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  DATABASE_URL_TEST: z.string().min(1).optional(),
  JWT_ACCESS_SECRET: z.string().min(1),
  JWT_REFRESH_SECRET: z.string().min(1),
  ADMIN_SIGNUP_SECRET: z.string().min(1),
  CORS_ORIGIN: z.string().min(1).default("http://localhost:5173"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
}

export const env = parsed.data;

if (env.NODE_ENV === "test" && !env.DATABASE_URL_TEST) {
  throw new Error("Invalid environment configuration: DATABASE_URL_TEST must be set when NODE_ENV=test");
}

export const databaseUrl = env.NODE_ENV === "test" ? (env.DATABASE_URL_TEST as string) : env.DATABASE_URL;

export const corsOrigins = env.CORS_ORIGIN.split(",").map((origin) => origin.trim());
