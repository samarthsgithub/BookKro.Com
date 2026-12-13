import { CookieOptions, Request, RequestHandler, Response } from "express";
import { env } from "../../config/env";
import { AppError } from "../../utils/app-error";
import { REFRESH_TOKEN_TTL_MS } from "./auth.constants";
import { AuthService } from "./auth.service";
import { loginSchema, registerAdminSchema, registerSchema } from "./auth.validation";

const REFRESH_TOKEN_COOKIE = "refreshToken";

const REFRESH_TOKEN_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  // "strict"/"lax" cookies are never sent cross-site, and the deployed frontend
  // (Vercel) and backend (Render) are on different sites, not just different
  // ports like local dev - "none" (which browsers require to be paired with
  // secure, already true in production) is what lets the refresh cookie work there.
  sameSite: env.NODE_ENV === "production" ? "none" : "strict",
};

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setRefreshCookie(res: Response, token: string): void {
    res.cookie(REFRESH_TOKEN_COOKIE, token, {
      ...REFRESH_TOKEN_COOKIE_OPTIONS,
      maxAge: REFRESH_TOKEN_TTL_MS,
    });
  }

  private getRefreshCookie(req: Request): string | undefined {
    return req.cookies?.[REFRESH_TOKEN_COOKIE];
  }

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

      this.setRefreshCookie(res, refreshToken);
      res.status(200).json({ accessToken });
    } catch (err) {
      next(err);
    }
  };

  refresh: RequestHandler = async (req, res, next) => {
    try {
      const incomingToken = this.getRefreshCookie(req);
      if (!incomingToken) {
        throw new AppError(401, "INVALID_REFRESH_TOKEN", "Refresh token missing.");
      }

      const { accessToken, refreshToken } = await this.authService.refresh(incomingToken);

      this.setRefreshCookie(res, refreshToken);
      res.status(200).json({ accessToken });
    } catch (err) {
      next(err);
    }
  };

  logout: RequestHandler = async (req, res, next) => {
    try {
      const incomingToken = this.getRefreshCookie(req);
      if (incomingToken) {
        await this.authService.logout(incomingToken);
      }

      res.clearCookie(REFRESH_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE_OPTIONS);
      res.status(200).json({ message: "Logged out." });
    } catch (err) {
      next(err);
    }
  };
}
