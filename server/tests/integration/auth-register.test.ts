import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";

describe("POST /api/auth/register", () => {
  afterEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates a user and returns 201 with id and email, never the password hash", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ email: "ada@example.com", password: "Str0ng!Pass" });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ email: "ada@example.com" });
    expect(response.body.id).toEqual(expect.any(String));
    expect(response.body).not.toHaveProperty("passwordHash");
    expect(response.body).not.toHaveProperty("password");
  });

  it("rejects a duplicate email with 409", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ email: "dup@example.com", password: "Str0ng!Pass" });

    const response = await request(app)
      .post("/api/auth/register")
      .send({ email: "dup@example.com", password: "Str0ng!Pass" });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      error: { code: "EMAIL_ALREADY_REGISTERED" },
    });
  });

  it("rejects an invalid email with 400", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ email: "not-an-email", password: "Str0ng!Pass" });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it.each([
    ["too short", "Sh0rt!"],
    ["no digit", "NoDigitsHere!"],
    ["no symbol", "NoSymbol123"],
    ["no uppercase", "no-upper-123"],
    ["no lowercase", "NO-LOWER-123"],
  ])("rejects a password that is %s with 400", async (_label, password) => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ email: "weakpass@example.com", password });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("ignores a role field in the request body and always creates a USER", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ email: "wannabe-admin@example.com", password: "Str0ng!Pass", role: "ADMIN" });

    const stored = await prisma.user.findUnique({ where: { email: "wannabe-admin@example.com" } });

    expect(stored?.role).toBe("USER");
  });
});
