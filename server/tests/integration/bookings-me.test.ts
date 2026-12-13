import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createUserToken } from "../helpers/auth-tokens";
import { createEvent } from "../helpers/create-event";

describe("GET /api/bookings/me", () => {
  afterEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("returns an empty list when the user has no bookings", async () => {
    const token = await createUserToken("bookings-me-user@example.com");

    const response = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ bookings: [] });
  });

  it("returns the authenticated user's bookings", async () => {
    const token = await createUserToken("bookings-me-user@example.com");
    const event = await createEvent({ priceCents: 2000 });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 2 });

    const response = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0]).toMatchObject({
      eventId: event.id,
      ticketCount: 2,
      totalPriceCents: 4000,
      status: "CONFIRMED",
    });
  });

  it("includes each booking's event details so the client can show what was booked", async () => {
    const token = await createUserToken("bookings-me-user@example.com");
    const event = await createEvent({ priceCents: 2000 });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 1 });

    const response = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings[0].event).toEqual({
      id: event.id,
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: event.dateTime.toISOString(),
    });
  });

  it("does not return another user's bookings", async () => {
    const otherToken = await createUserToken("bookings-me-other@example.com");
    const event = await createEvent();

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${otherToken}`)
      .send({ ticketCount: 1 });

    const token = await createUserToken("bookings-me-user@example.com");
    const response = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ bookings: [] });
  });

  it("rejects a request with no token with 401", async () => {
    const response = await request(app).get("/api/bookings/me");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });
});
