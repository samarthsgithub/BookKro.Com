import { prisma } from "../../src/config/prisma";
import { Event } from "../../generated/prisma/client";

export function createEvent(overrides: Partial<Parameters<typeof prisma.event.create>[0]["data"]> = {}): Promise<Event> {
  return prisma.event.create({
    data: {
      eventCode: `EVT-${Math.random().toString(36).slice(2, 10)}`,
      name: "Summer Concert",
      venue: "City Arena",
      category: "concert",
      dateTime: new Date("2099-01-01T00:00:00.000Z"),
      priceCents: 2500,
      seatsAvailable: 100,
      ...overrides,
    },
  });
}
