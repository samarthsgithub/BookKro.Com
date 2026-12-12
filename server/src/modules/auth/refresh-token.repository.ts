import { PrismaClient, RefreshToken } from "../../../generated/prisma/client";

export class RefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: { userId: string; tokenHash: string; expiresAt: Date }) {
    return this.prisma.refreshToken.create({ data });
  }

  findByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  revoke(id: string) {
    return this.prisma.refreshToken.update({ where: { id }, data: { revoked: true } });
  }
}
