import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createAdminToken, createUserToken } from "../helpers/auth-tokens";

describe("POST /api/events", () => {
  afterEach(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates an event when called by an admin with a valid payload", async () => {
    const token = await createAdminToken("event-admin@example.com");

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "CONCERT-001",
        name: "Summer Concert",
        venue: "City Arena",
        category: "concert",
        dateTime: "2027-06-01T18:00:00.000Z",
        priceCents: 2500,
        seats: 100,
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      eventCode: "CONCERT-001",
      name: "Summer Concert",
      venue: "City Arena",
      category: "concert",
      priceCents: 2500,
      seatsAvailable: 100,
    });
  });

  it("rejects a payload missing required fields with 400", async () => {
    const token = await createAdminToken("event-admin@example.com");

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Summer Concert",
        venue: "City Arena",
        category: "concert",
        dateTime: "2027-06-01T18:00:00.000Z",
        priceCents: 2500,
        seats: 100,
      });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("rejects a duplicate eventCode with 409", async () => {
    const token = await createAdminToken("event-admin@example.com");
    const payload = {
      eventCode: "CONCERT-001",
      name: "Summer Concert",
      venue: "City Arena",
      category: "concert",
      dateTime: "2027-06-01T18:00:00.000Z",
      priceCents: 2500,
      seats: 100,
    };

    await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send(payload);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...payload, name: "Another Concert" });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      error: { code: "EVENT_CODE_ALREADY_EXISTS" },
    });
  });

  it("rejects a non-admin user with 403", async () => {
    const token = await createUserToken("event-user@example.com");

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "CONCERT-002",
        name: "Summer Concert",
        venue: "City Arena",
        category: "concert",
        dateTime: "2027-06-01T18:00:00.000Z",
        priceCents: 2500,
        seats: 100,
      });

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({
      error: { code: "FORBIDDEN" },
    });
  });

  it("rejects a request with no token with 401", async () => {
    const response = await request(app).post("/api/events").send({
      eventCode: "CONCERT-003",
      name: "Summer Concert",
      venue: "City Arena",
      category: "concert",
      dateTime: "2027-06-01T18:00:00.000Z",
      priceCents: 2500,
      seats: 100,
    });

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      error: { code: "UNAUTHORIZED" },
    });
  });
});
