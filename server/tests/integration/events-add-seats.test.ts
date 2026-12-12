import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createAdminToken, createUserToken } from "../helpers/auth-tokens";
import { createEvent } from "../helpers/create-event";

describe("POST /api/events/:id/add-seats", () => {
  afterEach(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("adds seats to an event when called by an admin", async () => {
    const token = await createAdminToken("events-add-seats-admin@example.com");
    const event = await createEvent({ seatsAvailable: 10 });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: event.id, seatsAvailable: 15 });
  });

  it.each([
    ["zero", 0],
    ["negative", -1],
    ["non-integer", 1.5],
    ["a string", "5"],
  ])("rejects a seats count that is %s with 400", async (_label, seats) => {
    const token = await createAdminToken("events-add-seats-admin@example.com");
    const event = await createEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${token}`)
      .send({ seats });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
  });

  it("returns 404 for an unknown event id", async () => {
    const token = await createAdminToken("events-add-seats-admin@example.com");

    const response = await request(app)
      .post("/api/events/00000000-0000-0000-0000-000000000000/add-seats")
      .set("Authorization", `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "EVENT_NOT_FOUND" } });
  });

  it("rejects a non-admin user with 403", async () => {
    const token = await createUserToken("events-add-seats-user@example.com");
    const event = await createEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
  });

  it("rejects a request with no token with 401", async () => {
    const event = await createEvent();

    const response = await request(app).post(`/api/events/${event.id}/add-seats`).send({ seats: 5 });

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });
});
