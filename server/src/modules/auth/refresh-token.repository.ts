import { PrismaClient } from "../../../generated/prisma/client";

export class RefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: { userId: string; tokenHash: string; expiresAt: Date }) {
    return this.prisma.refreshToken.create({ data });
  }
}
