import { Booking, PrismaClient } from "../../../generated/prisma/client";

export class BookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createWithSeatDecrement(
    eventId: string,
    userId: string,
    ticketCount: number,
    totalPriceCents: number,
  ): Promise<Booking | null> {
    return this.prisma.$transaction(async (tx) => {
      const decremented = await tx.event.updateMany({
        where: { id: eventId, seatsAvailable: { gte: ticketCount } },
        data: { seatsAvailable: { decrement: ticketCount } },
      });

      if (decremented.count === 0) {
        return null;
      }

      return tx.booking.create({
        data: { eventId, userId, ticketCount, totalPriceCents },
      });
    });
  }

  findByUserId(userId: string): Promise<Booking[]> {
    return this.prisma.booking.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  }

  findById(id: string): Promise<Booking | null> {
    return this.prisma.booking.findUnique({ where: { id } });
  }

  async cancelWithSeatIncrement(id: string, eventId: string, ticketCount: number): Promise<Booking | null> {
    return this.prisma.$transaction(async (tx) => {
      const cancelled = await tx.booking.updateMany({
        where: { id, status: "CONFIRMED" },
        data: { status: "CANCELLED" },
      });

      if (cancelled.count === 0) {
        return null;
      }

      await tx.event.update({
        where: { id: eventId },
        data: { seatsAvailable: { increment: ticketCount } },
      });

      return tx.booking.findUniqueOrThrow({ where: { id } });
    });
  }
}
