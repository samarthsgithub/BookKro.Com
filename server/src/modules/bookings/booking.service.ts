import { Booking } from "../../../generated/prisma/client";
import { EventRepository } from "../events/event.repository";
import { AppError } from "../../utils/app-error";
import { Clock } from "../../utils/clock";
import { BookingRepository, BookingWithEvent } from "./booking.repository";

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

  listMyBookings(userId: string): Promise<BookingWithEvent[]> {
    return this.bookingRepository.findByUserIdWithEvent(userId);
  }

  async cancelBooking(id: string, userId: string): Promise<Booking> {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) {
      throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found.");
    }

    if (booking.userId !== userId) {
      throw new AppError(403, "FORBIDDEN", "You do not own this booking.");
    }

    if (booking.status === "CANCELLED") {
      throw new AppError(400, "BOOKING_ALREADY_CANCELLED", "This booking is already cancelled.");
    }

    const event = await this.eventRepository.findById(booking.eventId);
    if (event && event.dateTime <= this.clock.now()) {
      throw new AppError(400, "EVENT_ALREADY_STARTED", "This event has already started.");
    }

    const cancelled = await this.bookingRepository.cancelWithSeatIncrement(
      id,
      booking.eventId,
      booking.ticketCount,
    );

    if (!cancelled) {
      throw new AppError(400, "BOOKING_ALREADY_CANCELLED", "This booking is already cancelled.");
    }

    return cancelled;
  }
}
