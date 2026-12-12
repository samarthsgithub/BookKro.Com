import request from "supertest";
import { app } from "../../src/app";
import { env } from "../../src/config/env";
import { prisma } from "../../src/config/prisma";

describe("POST /api/auth/register-admin", () => {
  afterEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates an ADMIN user with the correct admin secret", async () => {
    const response = await request(app).post("/api/auth/register-admin").send({
      email: "admin@example.com",
      password: "Str0ng!Pass",
      adminSecret: env.ADMIN_SIGNUP_SECRET,
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ email: "admin@example.com" });

    const stored = await prisma.user.findUnique({ where: { email: "admin@example.com" } });
    expect(stored?.role).toBe("ADMIN");
  });

  it("rejects a wrong admin secret with 403", async () => {
    const response = await request(app).post("/api/auth/register-admin").send({
      email: "wrong-secret@example.com",
      password: "Str0ng!Pass",
      adminSecret: "not-the-right-secret",
    });

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({
      error: { code: "INVALID_ADMIN_SECRET" },
    });
  });

  it("rejects a missing admin secret with 400 validation error", async () => {
    const response = await request(app)
      .post("/api/auth/register-admin")
      .send({ email: "missing-secret@example.com", password: "Str0ng!Pass" });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("rejects a duplicate email with 409", async () => {
    const payload = {
      email: "dup-admin@example.com",
      password: "Str0ng!Pass",
      adminSecret: env.ADMIN_SIGNUP_SECRET,
    };
    await request(app).post("/api/auth/register-admin").send(payload);

    const response = await request(app).post("/api/auth/register-admin").send(payload);

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      error: { code: "EMAIL_ALREADY_REGISTERED" },
    });
  });

  it("rejects a weak password with 400 validation error", async () => {
    const response = await request(app).post("/api/auth/register-admin").send({
      email: "weak-admin@example.com",
      password: "weak",
      adminSecret: env.ADMIN_SIGNUP_SECRET,
    });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });
});
