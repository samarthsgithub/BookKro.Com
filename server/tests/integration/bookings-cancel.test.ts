import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createUserToken } from "../helpers/auth-tokens";
import { createEvent } from "../helpers/create-event";

async function createBooking(token: string, eventId: string, ticketCount = 1) {
  const response = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${token}`)
    .send({ ticketCount });

  return response.body;
}

describe("POST /api/bookings/:id/cancel", () => {
  afterEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("cancels the owning user's booking and restores seats", async () => {
    const token = await createUserToken("bookings-cancel-user@example.com");
    const event = await createEvent({ seatsAvailable: 10 });
    const booking = await createBooking(token, event.id, 3);

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: booking.id, status: "CANCELLED" });

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });
});
