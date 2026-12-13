/**
 * Seeds demo data so a fresh database has something to browse:
 * one admin, one regular user, and a dozen upcoming events across every category.
 *
 *   npm run db:seed
 *
 * Safe to re-run: users and events that already exist (by email / event code) are left alone.
 * Credentials default to well-known demo values, which is fine locally but not on a shared or
 * deployed database, so in production SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD must be set.
 */
import { prisma } from "../src/config/prisma";
import { env } from "../src/config/env";
import { hashPassword } from "../src/utils/password";

const DEMO_ADMIN = {
  email: process.env.SEED_ADMIN_EMAIL ?? "admin@ticketly.local",
  password: process.env.SEED_ADMIN_PASSWORD ?? "Admin!2345",
};
const DEMO_USER = {
  email: process.env.SEED_USER_EMAIL ?? "user@ticketly.local",
  password: process.env.SEED_USER_PASSWORD ?? "User!2345",
};

// [eventCode, name, venue, category, days from now, hour, price in cents, seats]
const EVENTS: [string, string, string, string, number, number, number, number][] = [
  ["DEMO-JAZZ", "Midnight Jazz Sessions", "Blue Note Lounge, Mumbai", "Music", 4, 21, 1499, 120],
  ["DEMO-INDIE", "Indie Nights: Live & Loud", "The Warehouse, Bengaluru", "Music", 11, 20, 2499, 300],
  ["DEMO-SYMPH", "Symphony Under the Stars", "Open Air Amphitheatre, Pune", "Music", 26, 19, 3999, 800],
  ["DEMO-STANDUP", "Stand-up Saturday", "The Habitat, Mumbai", "Comedy", 6, 20, 799, 8],
  ["DEMO-IMPROV", "Improv Jam: Anything Goes", "Canvas Laugh Club, Delhi", "Comedy", 15, 21, 999, 150],
  ["DEMO-DERBY", "City Derby: Final Showdown", "Riverside Stadium, Kolkata", "Sports", 9, 18, 2999, 2000],
  ["DEMO-MARATHON", "Sunrise Half Marathon", "Marine Drive, Mumbai", "Sports", 33, 6, 1200, 500],
  ["DEMO-HAMLET", "Hamlet: A Modern Retelling", "Prithvi Theatre, Mumbai", "Theatre", 13, 19, 1800, 3],
  ["DEMO-MUSICAL", "The Night Market — A Musical", "Ranga Shankara, Bengaluru", "Theatre", 21, 19, 2200, 250],
  ["DEMO-PHOTO", "Street Photography Walk", "Old Town Square, Jaipur", "Workshop", 7, 8, 1500, 25],
  ["DEMO-POTTERY", "Pottery for Beginners", "Clay Studio, Goa", "Workshop", 17, 11, 2800, 12],
  ["DEMO-UX", "Design Sprint in a Day", "Innovation Hub, Hyderabad", "Workshop", 40, 10, 4500, 40],
];

function daysFromNow(days: number, hour: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function ensureUser(email: string, password: string, role: "ADMIN" | "USER"): Promise<string> {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return `exists   ${role.padEnd(5)} ${email}`;
  await prisma.user.create({ data: { email, passwordHash: await hashPassword(password), role } });
  return `created  ${role.padEnd(5)} ${email}`;
}

async function main() {
  if (env.NODE_ENV === "production" && (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_USER_PASSWORD)) {
    throw new Error("Refusing to seed production with default passwords: set SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD.");
  }

  console.log(await ensureUser(DEMO_ADMIN.email, DEMO_ADMIN.password, "ADMIN"));
  console.log(await ensureUser(DEMO_USER.email, DEMO_USER.password, "USER"));

  let created = 0;
  for (const [eventCode, name, venue, category, days, hour, priceCents, seats] of EVENTS) {
    const existing = await prisma.event.findUnique({ where: { eventCode } });
    if (existing) continue;
    await prisma.event.create({
      data: { eventCode, name, venue, category, dateTime: daysFromNow(days, hour), priceCents, seatsAvailable: seats },
    });
    created += 1;
  }
  console.log(`events   ${created} created, ${EVENTS.length - created} already present`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
