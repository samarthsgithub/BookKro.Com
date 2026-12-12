import { PrismaClient, Role, User } from "../../../generated/prisma/client";

export class UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: { email: string; passwordHash: string; role: Role }): Promise<User> {
    return this.prisma.user.create({ data });
  }
}
