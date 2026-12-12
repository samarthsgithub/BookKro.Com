import { Router } from "express";
import { prisma } from "../../config/prisma";
import { authenticate } from "../../middleware/authenticate";
import { requireAdmin } from "../../middleware/require-admin";
import { SystemClock } from "../../utils/clock";
import { bookingController } from "../bookings/booking.routes";
import { EventController } from "./event.controller";
import { EventRepository } from "./event.repository";
import { EventService } from "./event.service";

const eventRepository = new EventRepository(prisma);
const eventService = new EventService(eventRepository, new SystemClock());
const eventController = new EventController(eventService);

export const eventsRouter = Router();

eventsRouter.post("/", authenticate, requireAdmin, eventController.create);
eventsRouter.get("/", authenticate, eventController.list);
eventsRouter.get("/search", authenticate, eventController.search);
eventsRouter.put("/:id", authenticate, requireAdmin, eventController.update);
eventsRouter.delete("/:id", authenticate, requireAdmin, eventController.delete);
eventsRouter.post("/:id/book", authenticate, bookingController.book);
eventsRouter.post("/:id/add-seats", authenticate, requireAdmin, eventController.addSeats);
