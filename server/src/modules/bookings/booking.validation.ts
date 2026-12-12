import { z } from "zod";

export const bookEventSchema = z.object({
  ticketCount: z.number().int().positive(),
});

export type BookEventInput = z.infer<typeof bookEventSchema>;
