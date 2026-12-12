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

  it("rejects cancelling an already-cancelled booking with 400", async () => {
    const token = await createUserToken("bookings-cancel-user@example.com");
    const event = await createEvent();
    const booking = await createBooking(token, event.id);

    await request(app).post(`/api/bookings/${booking.id}/cancel`).set("Authorization", `Bearer ${token}`);

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "BOOKING_ALREADY_CANCELLED" } });
  });

  it("rejects cancelling after the event has started with 400", async () => {
    const token = await createUserToken("bookings-cancel-user@example.com");
    const event = await createEvent({ dateTime: new Date("2099-01-01T00:00:00.000Z") });
    const booking = await createBooking(token, event.id);

    await prisma.event.update({ where: { id: event.id }, data: { dateTime: new Date("2020-01-01T00:00:00.000Z") } });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "EVENT_ALREADY_STARTED" } });
  });

  it("rejects cancelling another user's booking with 403", async () => {
    const ownerToken = await createUserToken("bookings-cancel-owner@example.com");
    const event = await createEvent();
    const booking = await createBooking(ownerToken, event.id);

    const otherToken = await createUserToken("bookings-cancel-other@example.com");
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${otherToken}`);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
  });

  it("returns 404 for an unknown booking id", async () => {
    const token = await createUserToken("bookings-cancel-user@example.com");

    const response = await request(app)
      .post("/api/bookings/00000000-0000-0000-0000-000000000000/cancel")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "BOOKING_NOT_FOUND" } });
  });

  it("rejects a request with no token with 401", async () => {
    const response = await request(app).post("/api/bookings/00000000-0000-0000-0000-000000000000/cancel");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("never double-credits seats under concurrent cancel requests", async () => {
    const token = await createUserToken("bookings-cancel-user@example.com");
    const event = await createEvent({ seatsAvailable: 10 });
    const booking = await createBooking(token, event.id, 3);

    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(app).post(`/api/bookings/${booking.id}/cancel`).set("Authorization", `Bearer ${token}`),
      ),
    );

    const succeeded = responses.filter((r) => r.status === 200);
    const rejected = responses.filter((r) => r.status === 400);

    expect(succeeded).toHaveLength(1);
    expect(rejected).toHaveLength(4);
    rejected.forEach((r) => expect(r.body).toMatchObject({ error: { code: "BOOKING_ALREADY_CANCELLED" } }));

    const finalEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(finalEvent?.seatsAvailable).toBe(10);
  });
});
