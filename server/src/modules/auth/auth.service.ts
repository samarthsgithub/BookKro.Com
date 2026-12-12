import { Role } from "../../../generated/prisma/client";
import { AppError } from "../../utils/app-error";
import { Clock } from "../../utils/clock";
import { hashPassword } from "../../utils/password";
import { UserRepository } from "./user.repository";

export interface RegisterInput {
  email: string;
  password: string;
}

export interface RegisteredUser {
  id: string;
  email: string;
}

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly clock: Clock,
  ) {}

  async register(input: RegisterInput): Promise<RegisteredUser> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.userRepository.create({
      email: input.email,
      passwordHash,
      role: Role.USER,
    });

    return { id: user.id, email: user.email };
  }
}
