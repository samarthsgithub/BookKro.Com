import { PrismaClient } from "../../generated/prisma/client";
import { databaseUrl } from "./env";

export const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});
