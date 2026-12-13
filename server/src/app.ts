import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { corsOrigins } from "./config/env";
import { prisma } from "./config/prisma";
import { errorHandler } from "./middleware/error-handler";
import { authRouter } from "./modules/auth/auth.routes";
import { bookingsRouter } from "./modules/bookings/booking.routes";
import { eventsRouter } from "./modules/events/event.routes";

export const app = express();

app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.status(200).json({ status: "ok", db: "connected" });
});

app.use("/api/auth", authRouter);
app.use("/api/events", eventsRouter);
app.use("/api/bookings", bookingsRouter);

app.use(errorHandler);
