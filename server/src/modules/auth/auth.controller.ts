import { RequestHandler } from "express";
import { env } from "../../config/env";
import { REFRESH_TOKEN_TTL_MS } from "./auth.constants";
import { AuthService } from "./auth.service";
import { loginSchema, registerAdminSchema, registerSchema } from "./auth.validation";

const REFRESH_TOKEN_COOKIE = "refreshToken";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register: RequestHandler = async (req, res, next) => {
    try {
      const { email, password } = registerSchema.parse(req.body);
      const user = await this.authService.register({ email, password });
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  };

  registerAdmin: RequestHandler = async (req, res, next) => {
    try {
      const { email, password, adminSecret } = registerAdminSchema.parse(req.body);
      const user = await this.authService.registerAdmin({ email, password, adminSecret });
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  };

  login: RequestHandler = async (req, res, next) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const { accessToken, refreshToken } = await this.authService.login({ email, password });

      res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: REFRESH_TOKEN_TTL_MS,
      });
      res.status(200).json({ accessToken });
    } catch (err) {
      next(err);
    }
  };
}
