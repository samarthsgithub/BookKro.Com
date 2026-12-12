import { Event, PrismaClient } from "../../../generated/prisma/client";

export class EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByCode(eventCode: string): Promise<Event | null> {
    return this.prisma.event.findUnique({ where: { eventCode } });
  }

  create(data: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: Date;
    priceCents: number;
    seatsAvailable: number;
  }): Promise<Event> {
    return this.prisma.event.create({ data });
  }
}
