import { RequestHandler } from "express";
import { AuthenticatedRequest } from "../../middleware/authenticate";
import { BookingService } from "./booking.service";
import { bookEventSchema } from "./booking.validation";

export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book: RequestHandler = async (req, res, next) => {
    try {
      const { ticketCount } = bookEventSchema.parse(req.body);
      const { sub: userId } = (req as AuthenticatedRequest).user;
      const booking = await this.bookingService.bookTickets(String(req.params.id), userId, ticketCount);
      res.status(201).json(booking);
    } catch (err) {
      next(err);
    }
  };

  listMine: RequestHandler = async (req, res, next) => {
    try {
      const { sub: userId } = (req as AuthenticatedRequest).user;
      const bookings = await this.bookingService.listMyBookings(userId);
      res.status(200).json({ bookings });
    } catch (err) {
      next(err);
    }
  };

  cancel: RequestHandler = async (req, res, next) => {
    try {
      const { sub: userId } = (req as AuthenticatedRequest).user;
      const booking = await this.bookingService.cancelBooking(String(req.params.id), userId);
      res.status(200).json(booking);
    } catch (err) {
      next(err);
    }
  };
}
