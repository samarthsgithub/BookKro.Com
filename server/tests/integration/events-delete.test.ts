import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createAdminToken } from "../helpers/auth-tokens";
import { createEvent } from "../helpers/create-event";

describe("DELETE /api/events/:id", () => {
  afterEach(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("soft-deletes an event when called by an admin", async () => {
    const token = await createAdminToken("events-delete-admin@example.com");
    const event = await createEvent();

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ message: expect.any(String) });

    const stored = await prisma.event.findUnique({ where: { id: event.id } });
    expect(stored).not.toBeNull();
    expect(stored?.isDeleted).toBe(true);
  });
});
