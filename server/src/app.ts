import express from "express";
import { prisma } from "./config/prisma";

export const app = express();

app.get("/api/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.status(200).json({ status: "ok", db: "connected" });
});
