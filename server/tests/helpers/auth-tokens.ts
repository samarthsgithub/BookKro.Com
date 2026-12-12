import { prisma } from "../../src/config/prisma";
import { Role } from "../../generated/prisma/client";
import { hashPassword } from "../../src/utils/password";
import { signAccessToken } from "../../src/utils/tokens";

async function createToken(email: string, role: Role): Promise<string> {
  const user = await prisma.user.create({
    data: { email, passwordHash: await hashPassword("Str0ng!Pass"), role },
  });

  return signAccessToken({ sub: user.id, role: user.role });
}

export function createAdminToken(email: string): Promise<string> {
  return createToken(email, Role.ADMIN);
}

export function createUserToken(email: string): Promise<string> {
  return createToken(email, Role.USER);
}
