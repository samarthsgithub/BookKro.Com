import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createAdminToken, createUserToken } from "../helpers/auth-tokens";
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

  it("returns 404 for an unknown event id", async () => {
    const token = await createAdminToken("events-delete-admin@example.com");

    const response = await request(app)
      .delete("/api/events/00000000-0000-0000-0000-000000000000")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "EVENT_NOT_FOUND" } });
  });

  it("rejects a non-admin user with 403", async () => {
    const token = await createUserToken("events-delete-user@example.com");
    const event = await createEvent();

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
  });

  it("rejects a request with no token with 401", async () => {
    const event = await createEvent();

    const response = await request(app).delete(`/api/events/${event.id}`);

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("removes the event from GET /api/events after deletion", async () => {
    const token = await createAdminToken("events-delete-admin@example.com");
    const event = await createEvent();

    await request(app).delete(`/api/events/${event.id}`).set("Authorization", `Bearer ${token}`);

    const response = await request(app).get("/api/events").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(0);
    expect(response.body.total).toBe(0);
  });
});
