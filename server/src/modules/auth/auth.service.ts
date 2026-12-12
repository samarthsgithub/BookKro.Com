import { Role, User } from "../../../generated/prisma/client";
import { env } from "../../config/env";
import { AppError } from "../../utils/app-error";
import { Clock } from "../../utils/clock";
import { hashPassword, verifyPassword } from "../../utils/password";
import { generateRefreshToken, signAccessToken } from "../../utils/tokens";
import { REFRESH_TOKEN_TTL_MS } from "./auth.constants";
import { RefreshTokenRepository } from "./refresh-token.repository";
import { UserRepository } from "./user.repository";

export interface RegisterInput {
  email: string;
  password: string;
}

export interface RegisterAdminInput {
  email: string;
  password: string;
  adminSecret: string;
}

export interface RegisteredUser {
  id: string;
  email: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly clock: Clock,
  ) {}

  async register(input: RegisterInput): Promise<RegisteredUser> {
    const user = await this.createUser(input.email, input.password, Role.USER);
    return { id: user.id, email: user.email };
  }

  async registerAdmin(input: RegisterAdminInput): Promise<RegisteredUser> {
    if (input.adminSecret !== env.ADMIN_SIGNUP_SECRET) {
      throw new AppError(403, "INVALID_ADMIN_SECRET", "Invalid admin signup secret.");
    }

    const user = await this.createUser(input.email, input.password, Role.ADMIN);
    return { id: user.id, email: user.email };
  }

  private async createUser(email: string, password: string, role: Role): Promise<User> {
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new AppError(409, "EMAIL_ALREADY_REGISTERED", "An account with this email already exists.");
    }

    const passwordHash = await hashPassword(password);
    return this.userRepository.create({ email, passwordHash, role });
  }

  async login(input: LoginInput): Promise<LoginResult> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    const passwordMatches = await verifyPassword(input.password, user.passwordHash);
    if (!passwordMatches) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    const accessToken = signAccessToken({ sub: user.id, role: user.role });
    const { token: refreshToken, tokenHash } = generateRefreshToken();
    await this.refreshTokenRepository.create({
      userId: user.id,
      tokenHash,
      expiresAt: new Date(this.clock.now().getTime() + REFRESH_TOKEN_TTL_MS),
    });

    return { accessToken, refreshToken };
  }
}
