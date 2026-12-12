import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createUserToken } from "../helpers/auth-tokens";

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
});
