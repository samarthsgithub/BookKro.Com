import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { hashPassword } from "../../src/utils/password";

describe("POST /api/auth/logout", () => {
  const email = "logout@example.com";
  const password = "Str0ng!Pass";

  beforeEach(async () => {
    const passwordHash = await hashPassword(password);
    await prisma.user.create({ data: { email, passwordHash } });
  });

  afterEach(async () => {
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("revokes the current refresh token so it can no longer be used to refresh", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email, password });

    const logoutResponse = await agent.post("/api/auth/logout");
    expect(logoutResponse.status).toBe(200);

    const refreshResponse = await agent.post("/api/auth/refresh");
    expect(refreshResponse.status).toBe(401);
    expect(refreshResponse.body).toMatchObject({
      error: { code: "INVALID_REFRESH_TOKEN" },
    });
  });
});
