import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createAdminToken } from "../helpers/auth-tokens";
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
});
