import express, { Request, Response } from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { env } from "../../src/config/env";
import { authenticate, AuthenticatedRequest } from "../../src/middleware/authenticate";
import { errorHandler } from "../../src/middleware/error-handler";
import { requireAdmin } from "../../src/middleware/require-admin";

function buildTestApp() {
  const app = express();
  app.get("/admin-only", authenticate, requireAdmin, (req: Request, res: Response) => {
    res.status(200).json({ user: (req as AuthenticatedRequest).user });
  });
  app.use(errorHandler);
  return app;
}

function tokenFor(role: "USER" | "ADMIN") {
  return jwt.sign({ sub: "user-1", role }, env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
}

describe("requireAdmin middleware", () => {
  const app = buildTestApp();

  it("rejects a non-admin user with 403", async () => {
    const response = await request(app).get("/admin-only").set("Authorization", `Bearer ${tokenFor("USER")}`);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
  });

  it("allows an admin through", async () => {
    const response = await request(app).get("/admin-only").set("Authorization", `Bearer ${tokenFor("ADMIN")}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ user: { sub: "user-1", role: "ADMIN" } });
  });
});
