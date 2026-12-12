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

  async findUpcoming(after: Date, skip: number, take: number): Promise<{ events: Event[]; total: number }> {
    const where = { isDeleted: false, dateTime: { gte: after } };

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({ where, orderBy: { dateTime: "asc" }, skip, take }),
      this.prisma.event.count({ where }),
    ]);

    return { events, total };
  }
}
