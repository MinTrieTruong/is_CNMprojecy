import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export type AuthUser = {
  ma_nguoi_dung: number;
  ten_dang_nhap: string;
  vai_tro: string;
};

export interface AuthRequest extends Request {
  user?: AuthUser;
}

const SECRET = process.env.JWT_SECRET ?? "cnm-coffee-secret";

export function generateToken(user: AuthUser) {
  return jwt.sign(user, SECRET, { expiresIn: "8h" });
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing authorization token" });
  }

  const token = header.replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, SECRET) as AuthUser;
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

export function authorize(roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    if (!roles.includes(req.user.vai_tro)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    next();
  };
}
