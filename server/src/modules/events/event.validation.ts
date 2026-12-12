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

export const updateEventSchema = z.object({
  eventCode: z.string().min(1),
  name: z.string().min(1),
  venue: z.string().min(1),
  category: z.string().min(1),
  dateTime: z.string().datetime(),
  priceCents: z.number().int().nonnegative(),
});

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const addSeatsSchema = z.object({
  seats: z.number().int().positive(),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;

export const listEventsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;

export const searchEventsQuerySchema = z
  .object({
    category: z.string().min(1).optional(),
    name: z.string().min(1).optional(),
    venue: z.string().min(1).optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    priceMin: z.coerce.number().int().nonnegative().optional(),
    priceMax: z.coerce.number().int().nonnegative().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
  })
  .refine((query) => !query.dateFrom || !query.dateTo || query.dateFrom <= query.dateTo, {
    message: "dateFrom must not be after dateTo.",
    path: ["dateFrom"],
  });

export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
