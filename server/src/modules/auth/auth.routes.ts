import { Router } from "express";
import { prisma } from "../../config/prisma";
import { SystemClock } from "../../utils/clock";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { RefreshTokenRepository } from "./refresh-token.repository";
import { UserRepository } from "./user.repository";

const authService = new AuthService(
  new UserRepository(prisma),
  new RefreshTokenRepository(prisma),
  new SystemClock(),
);
const authController = new AuthController(authService);

export const authRouter = Router();

authRouter.post("/register", authController.register);
authRouter.post("/register-admin", authController.registerAdmin);
authRouter.post("/login", authController.login);
authRouter.post("/refresh", authController.refresh);
authRouter.post("/logout", authController.logout);
