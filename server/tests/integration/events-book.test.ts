import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createUserToken } from "../helpers/auth-tokens";
import { createEvent } from "../helpers/create-event";

describe("POST /api/events/:id/book", () => {
  afterEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("books tickets for an upcoming event with enough seats", async () => {
    const token = await createUserToken("events-book-user@example.com");
    const event = await createEvent({ priceCents: 2000, seatsAvailable: 10 });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 3 });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      eventId: event.id,
      ticketCount: 3,
      totalPriceCents: 6000,
      status: "CONFIRMED",
    });

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(7);
  });

  it("rejects booking more tickets than seats available with 400", async () => {
    const token = await createUserToken("events-book-user@example.com");
    const event = await createEvent({ seatsAvailable: 2 });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 3 });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "INSUFFICIENT_SEATS" } });

    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(2);
  });

  it("rejects booking an event that has already started with 400", async () => {
    const token = await createUserToken("events-book-user@example.com");
    const event = await createEvent({ dateTime: new Date("2020-01-01T00:00:00.000Z") });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 1 });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "EVENT_ALREADY_STARTED" } });
  });

  it.each([
    ["zero", 0],
    ["negative", -1],
    ["non-integer", 1.5],
    ["a string", "2"],
  ])("rejects a ticketCount that is %s with 400", async (_label, ticketCount) => {
    const token = await createUserToken("events-book-user@example.com");
    const event = await createEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
  });

  it("returns 404 for an unknown event id", async () => {
    const token = await createUserToken("events-book-user@example.com");

    const response = await request(app)
      .post("/api/events/00000000-0000-0000-0000-000000000000/book")
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 1 });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "EVENT_NOT_FOUND" } });
  });

  it("rejects a request with no token with 401", async () => {
    const event = await createEvent();

    const response = await request(app).post(`/api/events/${event.id}/book`).send({ ticketCount: 1 });

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("never oversells seats under concurrent booking requests", async () => {
    const token = await createUserToken("events-book-user@example.com");
    const event = await createEvent({ seatsAvailable: 5 });

    const responses = await Promise.all(
      Array.from({ length: 10 }, () =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set("Authorization", `Bearer ${token}`)
          .send({ ticketCount: 1 }),
      ),
    );

    const succeeded = responses.filter((r) => r.status === 201);
    const rejected = responses.filter((r) => r.status === 400);

    expect(succeeded).toHaveLength(5);
    expect(rejected).toHaveLength(5);
    rejected.forEach((r) => expect(r.body).toMatchObject({ error: { code: "INSUFFICIENT_SEATS" } }));

    const finalEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(finalEvent?.seatsAvailable).toBe(0);

    const bookingCount = await prisma.booking.count({ where: { eventId: event.id } });
    expect(bookingCount).toBe(5);
  });
});
