import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("A valid email is required."),
  password: z.string().min(1, "Password is required."),
});

export type RegisterRequestBody = z.infer<typeof registerSchema>;
