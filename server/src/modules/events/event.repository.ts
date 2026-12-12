import { Event, Prisma, PrismaClient } from "../../../generated/prisma/client";
import { escapeLikePattern } from "../../utils/escape-like";

export interface EventSearchFilters {
  category?: string;
  name?: string;
  venue?: string;
  dateFrom?: string;
  dateTo?: string;
  priceMin?: number;
  priceMax?: number;
}

export class EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByCode(eventCode: string): Promise<Event | null> {
    return this.prisma.event.findUnique({ where: { eventCode } });
  }

  findById(id: string): Promise<Event | null> {
    return this.prisma.event.findUnique({ where: { id } });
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

  update(
    id: string,
    data: { eventCode: string; name: string; venue: string; category: string; dateTime: Date; priceCents: number },
  ): Promise<Event> {
    return this.prisma.event.update({ where: { id }, data });
  }

  softDelete(id: string): Promise<Event> {
    return this.prisma.event.update({ where: { id }, data: { isDeleted: true } });
  }

  incrementSeats(id: string, seats: number): Promise<Event> {
    return this.prisma.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } });
  }

  findUpcoming(after: Date, skip: number, take: number): Promise<{ events: Event[]; total: number }> {
    return this.search({}, after, skip, take);
  }

  async search(
    filters: EventSearchFilters,
    after: Date,
    skip: number,
    take: number,
  ): Promise<{ events: Event[]; total: number }> {
    const gte = filters.dateFrom && new Date(filters.dateFrom) > after ? new Date(filters.dateFrom) : after;

    const where: Prisma.EventWhereInput = {
      isDeleted: false,
      dateTime: { gte, ...(filters.dateTo ? { lte: new Date(filters.dateTo) } : {}) },
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.name ? { name: { contains: escapeLikePattern(filters.name), mode: "insensitive" } } : {}),
      ...(filters.venue ? { venue: { contains: escapeLikePattern(filters.venue), mode: "insensitive" } } : {}),
      ...(filters.priceMin !== undefined || filters.priceMax !== undefined
        ? {
            priceCents: {
              ...(filters.priceMin !== undefined ? { gte: filters.priceMin } : {}),
              ...(filters.priceMax !== undefined ? { lte: filters.priceMax } : {}),
            },
          }
        : {}),
    };

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({ where, orderBy: { dateTime: "asc" }, skip, take }),
      this.prisma.event.count({ where }),
    ]);

    return { events, total };
  }
}
