import express, { Request, Response } from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { env } from "../../src/config/env";
import { errorHandler } from "../../src/middleware/error-handler";
import { authenticate, AuthenticatedRequest } from "../../src/middleware/authenticate";

function buildTestApp() {
  const app = express();
  app.get("/protected", authenticate, (req: Request, res: Response) => {
    res.status(200).json({ user: (req as AuthenticatedRequest).user });
  });
  app.use(errorHandler);
  return app;
}

describe("authenticate middleware", () => {
  const app = buildTestApp();

  it("rejects a request with no Authorization header", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("rejects a malformed token", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer not-a-real-jwt");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("rejects an expired token", async () => {
    const expiredToken = jwt.sign({ sub: "user-1", role: "USER" }, env.JWT_ACCESS_SECRET, {
      expiresIn: "-10s",
    });

    const response = await request(app).get("/protected").set("Authorization", `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("passes through with req.user populated for a valid token", async () => {
    const validToken = jwt.sign({ sub: "user-1", role: "USER" }, env.JWT_ACCESS_SECRET, {
      expiresIn: "15m",
    });

    const response = await request(app).get("/protected").set("Authorization", `Bearer ${validToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ user: { sub: "user-1", role: "USER" } });
  });
});
