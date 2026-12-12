import request from "supertest";
import { app } from "../../src/app";

describe("GET /api/health", () => {
  it("returns 200 with status ok", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: "ok" });
  });

  it("reports the database as connected", async () => {
    const response = await request(app).get("/api/health");

    expect(response.body).toMatchObject({ db: "connected" });
  });
});
