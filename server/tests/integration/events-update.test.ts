import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createAdminToken, createUserToken } from "../helpers/auth-tokens";

async function createEvent(overrides: Partial<Parameters<typeof prisma.event.create>[0]["data"]> = {}) {
  return prisma.event.create({
    data: {
      eventCode: `EVT-${Math.random().toString(36).slice(2, 10)}`,
      name: "Summer Concert",
      venue: "City Arena",
      category: "concert",
      dateTime: new Date("2099-01-01T00:00:00.000Z"),
      priceCents: 2500,
      seatsAvailable: 100,
      ...overrides,
    },
  });
}

describe("PUT /api/events/:id", () => {
  afterEach(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("updates an event when called by an admin with a valid payload", async () => {
    const token = await createAdminToken("events-update-admin@example.com");
    const event = await createEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: event.eventCode,
        name: "Updated Concert",
        venue: "Updated Arena",
        category: "music",
        dateTime: "2099-02-01T00:00:00.000Z",
        priceCents: 3000,
      });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: event.id,
      name: "Updated Concert",
      venue: "Updated Arena",
      category: "music",
      priceCents: 3000,
      seatsAvailable: 100,
    });
  });

  it("returns 404 for an unknown event id", async () => {
    const token = await createAdminToken("events-update-admin@example.com");

    const response = await request(app)
      .put("/api/events/00000000-0000-0000-0000-000000000000")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "ANY-CODE",
        name: "Updated Concert",
        venue: "Updated Arena",
        category: "music",
        dateTime: "2099-02-01T00:00:00.000Z",
        priceCents: 3000,
      });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "EVENT_NOT_FOUND" } });
  });

  it("rejects changing eventCode to one used by a different event with 409", async () => {
    const token = await createAdminToken("events-update-admin@example.com");
    const other = await createEvent({ eventCode: "TAKEN-CODE" });
    const event = await createEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: other.eventCode,
        name: "Updated Concert",
        venue: "Updated Arena",
        category: "music",
        dateTime: "2099-02-01T00:00:00.000Z",
        priceCents: 3000,
      });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "EVENT_CODE_ALREADY_EXISTS" } });
  });

  it("rejects a non-admin user with 403", async () => {
    const token = await createUserToken("events-update-user@example.com");
    const event = await createEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: event.eventCode,
        name: "Updated Concert",
        venue: "Updated Arena",
        category: "music",
        dateTime: "2099-02-01T00:00:00.000Z",
        priceCents: 3000,
      });

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
  });

  it("rejects a request with no token with 401", async () => {
    const event = await createEvent();

    const response = await request(app).put(`/api/events/${event.id}`).send({
      eventCode: event.eventCode,
      name: "Updated Concert",
      venue: "Updated Arena",
      category: "music",
      dateTime: "2099-02-01T00:00:00.000Z",
      priceCents: 3000,
    });

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("rejects a payload missing required fields with 400", async () => {
    const token = await createAdminToken("events-update-admin@example.com");
    const event = await createEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: event.eventCode,
        venue: "Updated Arena",
        category: "music",
        dateTime: "2099-02-01T00:00:00.000Z",
        priceCents: 3000,
      });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
  });
});
