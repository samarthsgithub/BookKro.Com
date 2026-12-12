import { PrismaClient, Role, User } from "../../../generated/prisma/client";

export class UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  create(data: { email: string; passwordHash: string; role: Role }): Promise<User> {
    return this.prisma.user.create({ data });
  }
}
