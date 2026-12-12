import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { hashPassword } from "../../src/utils/password";

describe("POST /api/auth/refresh", () => {
  const email = "refresh@example.com";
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

  it("returns a new access token and rotates the refresh cookie", async () => {
    const agent = request.agent(app);
    const loginResponse = await agent.post("/api/auth/login").send({ email, password });
    const originalRefreshCookie = loginResponse.headers["set-cookie"][0];

    const refreshResponse = await agent.post("/api/auth/refresh");

    expect(refreshResponse.status).toBe(200);
    expect(refreshResponse.body.accessToken).toEqual(expect.any(String));

    const rotatedRefreshCookie = refreshResponse.headers["set-cookie"][0];
    expect(rotatedRefreshCookie).toMatch(/HttpOnly/i);
    expect(rotatedRefreshCookie).not.toBe(originalRefreshCookie);
  });

  it("rejects reuse of a rotated-out refresh token with 401", async () => {
    const agent = request.agent(app);
    const loginResponse = await agent.post("/api/auth/login").send({ email, password });
    const originalRefreshCookie = loginResponse.headers["set-cookie"][0];

    await agent.post("/api/auth/refresh");

    const replayResponse = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", originalRefreshCookie);

    expect(replayResponse.status).toBe(401);
    expect(replayResponse.body).toMatchObject({
      error: { code: "INVALID_REFRESH_TOKEN" },
    });
  });

  it("rejects a request with no refresh cookie with 401", async () => {
    const response = await request(app).post("/api/auth/refresh");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      error: { code: "INVALID_REFRESH_TOKEN" },
    });
  });
});
