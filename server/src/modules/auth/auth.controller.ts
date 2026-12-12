import { RequestHandler } from "express";
import { env } from "../../config/env";
import { AuthService } from "./auth.service";
import { loginSchema, registerSchema } from "./auth.validation";

const REFRESH_TOKEN_COOKIE = "refreshToken";
const REFRESH_TOKEN_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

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

  login: RequestHandler = async (req, res, next) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const { accessToken, refreshToken } = await this.authService.login({ email, password });

      res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: REFRESH_TOKEN_COOKIE_MAX_AGE_MS,
      });
      res.status(200).json({ accessToken });
    } catch (err) {
      next(err);
    }
  };
}
