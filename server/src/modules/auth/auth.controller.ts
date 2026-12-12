import { RequestHandler } from "express";
import { AuthService } from "./auth.service";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register: RequestHandler = async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await this.authService.register({ email, password });
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  };
}
