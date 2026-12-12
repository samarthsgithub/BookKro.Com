import { RequestHandler } from "express";
import { EventService } from "./event.service";
import { createEventSchema } from "./event.validation";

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
}
