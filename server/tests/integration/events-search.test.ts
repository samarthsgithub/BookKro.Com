import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { createUserToken } from "../helpers/auth-tokens";

async function createEvent(overrides: Partial<Parameters<typeof prisma.event.create>[0]["data"]> = {}) {
  return prisma.event.create({
    data: {
      eventCode: `EVT-${Math.random().toString(36).slice(2, 10)}`,
      name: "Summer Concert",
      venue: "City Arena",
      category: "concert",
      dateTime: new Date("2099-01-01T00:00:00.000Z"),
      priceCents: 2500,
      seatsAvailable: 100,
      ...overrides,
    },
  });
}

describe("GET /api/events/search", () => {
  afterEach(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("filters by category", async () => {
    const token = await createUserToken("events-search-user@example.com");
    await createEvent({ category: "concert" });
    await createEvent({ category: "sports" });

    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "sports" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ category: "sports" });
  });

  it("filters by name, case-insensitive partial match", async () => {
    const token = await createUserToken("events-search-user@example.com");
    await createEvent({ name: "Summer Jazz Festival" });
    await createEvent({ name: "Winter Gala" });

    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "jazz" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ name: "Summer Jazz Festival" });
  });

  it("filters by venue, case-insensitive partial match", async () => {
    const token = await createUserToken("events-search-user@example.com");
    await createEvent({ venue: "Downtown Stadium" });
    await createEvent({ venue: "City Arena" });

    const response = await request(app)
      .get("/api/events/search")
      .query({ venue: "stadium" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ venue: "Downtown Stadium" });
  });

  it("filters by dateFrom/dateTo range", async () => {
    const token = await createUserToken("events-search-user@example.com");
    await createEvent({ eventCode: "EARLY", dateTime: new Date("2099-03-01T00:00:00.000Z") });
    await createEvent({ eventCode: "MID", dateTime: new Date("2099-06-01T00:00:00.000Z") });
    await createEvent({ eventCode: "LATE", dateTime: new Date("2099-09-01T00:00:00.000Z") });

    const response = await request(app)
      .get("/api/events/search")
      .query({ dateFrom: "2099-04-01T00:00:00.000Z", dateTo: "2099-07-01T00:00:00.000Z" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ eventCode: "MID" });
  });

  it("filters by priceMin/priceMax range", async () => {
    const token = await createUserToken("events-search-user@example.com");
    await createEvent({ eventCode: "CHEAP", priceCents: 500 });
    await createEvent({ eventCode: "MID-PRICE", priceCents: 2500 });
    await createEvent({ eventCode: "PRICEY", priceCents: 9000 });

    const response = await request(app)
      .get("/api/events/search")
      .query({ priceMin: 1000, priceMax: 5000 })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ eventCode: "MID-PRICE" });
  });

  it("combines multiple filters with AND semantics", async () => {
    const token = await createUserToken("events-search-user@example.com");
    await createEvent({ eventCode: "MATCH", category: "concert", priceCents: 2500 });
    await createEvent({ eventCode: "WRONG-CATEGORY", category: "sports", priceCents: 2500 });
    await createEvent({ eventCode: "WRONG-PRICE", category: "concert", priceCents: 9000 });

    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "concert", priceMax: 5000 })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ eventCode: "MATCH" });
  });

  it("rejects dateFrom after dateTo with 400", async () => {
    const token = await createUserToken("events-search-user@example.com");

    const response = await request(app)
      .get("/api/events/search")
      .query({ dateFrom: "2099-09-01T00:00:00.000Z", dateTo: "2099-03-01T00:00:00.000Z" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
  });

  it("treats an underscore in name as literal, not a SQL single-char wildcard", async () => {
    const token = await createUserToken("events-search-user@example.com");
    // Unescaped, "A_C" would match "ABC" too, since "_" matches any single character in LIKE/ILIKE.
    await createEvent({ eventCode: "LITERAL", name: "A_C Party" });
    await createEvent({ eventCode: "OTHER", name: "ABC Party" });

    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "A_C" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ eventCode: "LITERAL" });
  });

  it("paginates search results using page and limit query params", async () => {
    const token = await createUserToken("events-search-user@example.com");

    for (let i = 0; i < 3; i++) {
      await createEvent({
        eventCode: `SEARCH-PAGE-00${i}`,
        category: "concert",
        dateTime: new Date(`2099-01-0${i + 1}T00:00:00.000Z`),
      });
    }

    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "concert", page: 2, limit: 2 })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.page).toBe(2);
    expect(response.body.limit).toBe(2);
    expect(response.body.total).toBe(3);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ eventCode: "SEARCH-PAGE-002" });
  });

  it("rejects a request with no token with 401", async () => {
    const response = await request(app).get("/api/events/search");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });
});
