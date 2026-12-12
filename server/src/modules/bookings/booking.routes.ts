import { Router } from "express";
import { prisma } from "../../config/prisma";
import { authenticate } from "../../middleware/authenticate";
import { SystemClock } from "../../utils/clock";
import { EventRepository } from "../events/event.repository";
import { BookingController } from "./booking.controller";
import { BookingRepository } from "./booking.repository";
import { BookingService } from "./booking.service";

const bookingService = new BookingService(new BookingRepository(prisma), new EventRepository(prisma), new SystemClock());
export const bookingController = new BookingController(bookingService);

export const bookingsRouter = Router();

bookingsRouter.get("/me", authenticate, bookingController.listMine);
bookingsRouter.post("/:id/cancel", authenticate, bookingController.cancel);
