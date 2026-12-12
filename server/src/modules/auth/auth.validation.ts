import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("A valid email is required."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .regex(/[a-z]/, "Password must contain a lowercase letter.")
    .regex(/[A-Z]/, "Password must contain an uppercase letter.")
    .regex(/[0-9]/, "Password must contain a digit.")
    .regex(/[^a-zA-Z0-9]/, "Password must contain a symbol."),
});

export type RegisterRequestBody = z.infer<typeof registerSchema>;

export const registerAdminSchema = registerSchema.extend({
  adminSecret: z.string().min(1, "Admin secret is required."),
});

export type RegisterAdminRequestBody = z.infer<typeof registerAdminSchema>;

export const loginSchema = z.object({
  email: z.string().email("A valid email is required."),
  password: z.string().min(1, "Password is required."),
});

export type LoginRequestBody = z.infer<typeof loginSchema>;
