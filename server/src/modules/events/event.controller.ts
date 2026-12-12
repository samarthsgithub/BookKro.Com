import { RequestHandler } from "express";
import { EventService } from "./event.service";
import {
  addSeatsSchema,
  createEventSchema,
  listEventsQuerySchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from "./event.validation";

export class EventController {
  constructor(private readonly eventService: EventService) {}

  create: RequestHandler = async (req, res, next) => {
    try {
      const input = createEventSchema.parse(req.body);
      const event = await this.eventService.createEvent(input);
      res.status(201).json(event);
    } catch (err) {
      next(err);
    }
  };

  list: RequestHandler = async (req, res, next) => {
    try {
      const { page, limit } = listEventsQuerySchema.parse(req.query);
      const result = await this.eventService.listUpcoming(page, limit);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  search: RequestHandler = async (req, res, next) => {
    try {
      const query = searchEventsQuerySchema.parse(req.query);
      const result = await this.eventService.searchEvents(query);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  update: RequestHandler = async (req, res, next) => {
    try {
      const input = updateEventSchema.parse(req.body);
      const event = await this.eventService.updateEvent(String(req.params.id), input);
      res.status(200).json(event);
    } catch (err) {
      next(err);
    }
  };

  delete: RequestHandler = async (req, res, next) => {
    try {
      await this.eventService.deleteEvent(String(req.params.id));
      res.status(200).json({ message: "Event deleted." });
    } catch (err) {
      next(err);
    }
  };

  addSeats: RequestHandler = async (req, res, next) => {
    try {
      const { seats } = addSeatsSchema.parse(req.body);
      const event = await this.eventService.addSeats(String(req.params.id), seats);
      res.status(200).json(event);
    } catch (err) {
      next(err);
    }
  };
}
