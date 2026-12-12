import { Booking } from "../../../generated/prisma/client";
import { EventRepository } from "../events/event.repository";
import { AppError } from "../../utils/app-error";
import { Clock } from "../../utils/clock";
import { BookingRepository } from "./booking.repository";

export class BookingService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly eventRepository: EventRepository,
    private readonly clock: Clock,
  ) {}

  async bookTickets(eventId: string, userId: string, ticketCount: number): Promise<Booking> {
    const event = await this.eventRepository.findById(eventId);
    if (!event || event.isDeleted) {
      throw new AppError(404, "EVENT_NOT_FOUND", "Event not found.");
    }

    if (event.dateTime <= this.clock.now()) {
      throw new AppError(400, "EVENT_ALREADY_STARTED", "This event has already started.");
    }

    const booking = await this.bookingRepository.createWithSeatDecrement(
      eventId,
      userId,
      ticketCount,
      ticketCount * event.priceCents,
    );

    if (!booking) {
      throw new AppError(400, "INSUFFICIENT_SEATS", "Not enough seats available.");
    }

    return booking;
  }

  listMyBookings(userId: string): Promise<Booking[]> {
    return this.bookingRepository.findByUserId(userId);
  }
}
