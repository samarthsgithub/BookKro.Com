import { Event } from "../../../generated/prisma/client";
import { AppError } from "../../utils/app-error";
import { Clock } from "../../utils/clock";
import { CreateEventInput, SearchEventsQuery, UpdateEventInput } from "./event.validation";
import { EventRepository } from "./event.repository";

export class EventService {
  constructor(
    private readonly eventRepository: EventRepository,
    private readonly clock: Clock,
  ) {}

  async createEvent(input: CreateEventInput): Promise<Event> {
    const existing = await this.eventRepository.findByCode(input.eventCode);
    if (existing) {
      throw new AppError(409, "EVENT_CODE_ALREADY_EXISTS", "An event with this code already exists.");
    }

    return this.eventRepository.create({
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: new Date(input.dateTime),
      priceCents: input.priceCents,
      seatsAvailable: input.seats,
    });
  }

  async listUpcoming(page: number, limit: number): Promise<{ events: Event[]; page: number; limit: number; total: number }> {
    const skip = (page - 1) * limit;
    const { events, total } = await this.eventRepository.findUpcoming(this.clock.now(), skip, limit);

    return { events, page, limit, total };
  }

  async searchEvents(
    query: SearchEventsQuery,
  ): Promise<{ events: Event[]; page: number; limit: number; total: number }> {
    const { page, limit, ...filters } = query;
    const skip = (page - 1) * limit;
    const { events, total } = await this.eventRepository.search(filters, this.clock.now(), skip, limit);

    return { events, page, limit, total };
  }

  async updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new AppError(404, "EVENT_NOT_FOUND", "Event not found.");
    }

    if (input.eventCode !== existing.eventCode) {
      const duplicate = await this.eventRepository.findByCode(input.eventCode);
      if (duplicate) {
        throw new AppError(409, "EVENT_CODE_ALREADY_EXISTS", "An event with this code already exists.");
      }
    }

    return this.eventRepository.update(id, {
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: new Date(input.dateTime),
      priceCents: input.priceCents,
    });
  }

  async deleteEvent(id: string): Promise<void> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new AppError(404, "EVENT_NOT_FOUND", "Event not found.");
    }

    await this.eventRepository.softDelete(id);
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new AppError(404, "EVENT_NOT_FOUND", "Event not found.");
    }

    return this.eventRepository.incrementSeats(id, seats);
  }
}
