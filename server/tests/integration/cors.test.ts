import request from "supertest";
import { app } from "../../src/app";
import { corsOrigins } from "../../src/config/env";

describe("CORS", () => {
  it("allows the configured origin with credentials", async () => {
    const response = await request(app).get("/api/health").set("Origin", corsOrigins[0]);

    expect(response.headers["access-control-allow-origin"]).toBe(corsOrigins[0]);
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("does not allow an unconfigured origin", async () => {
    const response = await request(app).get("/api/health").set("Origin", "https://not-allowed.example.com");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
