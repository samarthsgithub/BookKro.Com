import { z } from "zod";

export const createEventSchema = z.object({
  eventCode: z.string().min(1),
  name: z.string().min(1),
  venue: z.string().min(1),
  category: z.string().min(1),
  dateTime: z.string().datetime(),
  priceCents: z.number().int().nonnegative(),
  seats: z.number().int().positive(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
