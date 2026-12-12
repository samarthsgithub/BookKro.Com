import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { hashPassword } from "../../src/utils/password";

describe("POST /api/auth/login", () => {
  const email = "login@example.com";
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

  it("returns 200 with an access token and sets an httpOnly refresh token cookie", async () => {
    const response = await request(app).post("/api/auth/login").send({ email, password });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toEqual(expect.any(String));

    const cookies = (response.headers["set-cookie"] ?? []) as unknown as string[];
    const refreshCookie = cookies.find((cookie) => cookie.startsWith("refreshToken="));
    expect(refreshCookie).toBeDefined();
    expect(refreshCookie).toMatch(/HttpOnly/i);
  });
});
