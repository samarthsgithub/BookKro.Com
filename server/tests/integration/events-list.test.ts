import request from "supertest";
import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { Role } from "../../generated/prisma/client";
import { hashPassword } from "../../src/utils/password";
import { signAccessToken } from "../../src/utils/tokens";

async function createUserToken(): Promise<string> {
  const user = await prisma.user.create({
    data: {
      email: "events-list-user@example.com",
      passwordHash: await hashPassword("Str0ng!Pass"),
      role: Role.USER,
    },
  });

  return signAccessToken({ sub: user.id, role: user.role });
}

describe("GET /api/events", () => {
  afterEach(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("returns an empty list when there are no events", async () => {
    const token = await createUserToken();

    const response = await request(app).get("/api/events").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ events: [], page: 1, limit: 10, total: 0 });
  });

  it("rejects a request with no token with 401", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("excludes events that are in the past", async () => {
    const token = await createUserToken();

    await prisma.event.create({
      data: {
        eventCode: "PAST-001",
        name: "Past Concert",
        venue: "City Arena",
        category: "concert",
        dateTime: new Date("2020-01-01T00:00:00.000Z"),
        priceCents: 2500,
        seatsAvailable: 100,
      },
    });
    const upcoming = await prisma.event.create({
      data: {
        eventCode: "FUTURE-001",
        name: "Future Concert",
        venue: "City Arena",
        category: "concert",
        dateTime: new Date("2099-01-01T00:00:00.000Z"),
        priceCents: 2500,
        seatsAvailable: 100,
      },
    });

    const response = await request(app).get("/api/events").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ id: upcoming.id, eventCode: "FUTURE-001" });
    expect(response.body.total).toBe(1);
  });

  it("includes sold-out upcoming events", async () => {
    const token = await createUserToken();

    await prisma.event.create({
      data: {
        eventCode: "SOLDOUT-001",
        name: "Sold Out Concert",
        venue: "City Arena",
        category: "concert",
        dateTime: new Date("2099-01-01T00:00:00.000Z"),
        priceCents: 2500,
        seatsAvailable: 0,
      },
    });

    const response = await request(app).get("/api/events").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ eventCode: "SOLDOUT-001", seatsAvailable: 0 });
  });

  it("excludes soft-deleted events", async () => {
    const token = await createUserToken();

    await prisma.event.create({
      data: {
        eventCode: "DELETED-001",
        name: "Deleted Concert",
        venue: "City Arena",
        category: "concert",
        dateTime: new Date("2099-01-01T00:00:00.000Z"),
        priceCents: 2500,
        seatsAvailable: 100,
        isDeleted: true,
      },
    });

    const response = await request(app).get("/api/events").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(0);
    expect(response.body.total).toBe(0);
  });

  it("paginates results using page and limit query params", async () => {
    const token = await createUserToken();

    for (let i = 0; i < 3; i++) {
      await prisma.event.create({
        data: {
          eventCode: `PAGE-00${i}`,
          name: `Concert ${i}`,
          venue: "City Arena",
          category: "concert",
          dateTime: new Date(`2099-01-0${i + 1}T00:00:00.000Z`),
          priceCents: 2500,
          seatsAvailable: 100,
        },
      });
    }

    const response = await request(app)
      .get("/api/events")
      .query({ page: 2, limit: 2 })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.page).toBe(2);
    expect(response.body.limit).toBe(2);
    expect(response.body.total).toBe(3);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0]).toMatchObject({ eventCode: "PAGE-002" });
  });
});
