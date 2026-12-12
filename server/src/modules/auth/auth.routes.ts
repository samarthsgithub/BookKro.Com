import { Router } from "express";
import { prisma } from "../../config/prisma";
import { SystemClock } from "../../utils/clock";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { UserRepository } from "./user.repository";

const authService = new AuthService(new UserRepository(prisma), new SystemClock());
const authController = new AuthController(authService);

export const authRouter = Router();

authRouter.post("/register", authController.register);
