import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { Role } from "../../generated/prisma/client";
import { hashPassword } from "../../src/utils/password";
import { signAccessToken } from "../../src/utils/tokens";

async function createUserToken(): Promise<string> {
  const user = await prisma.user.create({
    data: {
      email: "events-list-user@example.com",
      passwordHash: await hashPassword("Str0ng!Pass"),
      role: Role.USER,
    },
  });

  return signAccessToken({ sub: user.id, role: user.role });
}

describe("GET /api/events", () => {
  afterEach(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("returns an empty list when there are no events", async () => {
    const token = await createUserToken();

    const response = await request(app).get("/api/events").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ events: [], page: 1, limit: 10, total: 0 });
  });

  it("rejects a request with no token with 401", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });
});
