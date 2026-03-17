import { Router } from "express";
import { prisma } from "../utils/prisma";
import bcrypt from "bcrypt";
import { generateToken } from "../middleware/auth";

export const authRouter = Router();

// Register a new user (customer or staff)
authRouter.post("/register", async (req, res) => {
  const { ten_dang_nhap, mat_khau, vai_tro, so_dien_thoai } = req.body;
  if (!ten_dang_nhap || !mat_khau || !vai_tro) {
    return res.status(400).json({ error: "ten_dang_nhap, mat_khau, vai_tro are required" });
  }

  const hashed = await bcrypt.hash(mat_khau, 10);
  const user = await prisma.nguoiDung.create({
    data: {
      ten_dang_nhap,
      mat_khau: hashed,
      vai_tro,
      so_dien_thoai,
    },
  });

  const token = generateToken({
    ma_nguoi_dung: user.ma_nguoi_dung,
    ten_dang_nhap: user.ten_dang_nhap,
    vai_tro: user.vai_tro,
  });

  return res.json({ ok: true, user: { ...user, mat_khau: undefined }, token });
});

// Login and receive a JWT
authRouter.post("/login", async (req, res) => {
  const { ten_dang_nhap, mat_khau } = req.body;
  if (!ten_dang_nhap || !mat_khau) {
    return res.status(400).json({ error: "ten_dang_nhap and mat_khau are required" });
  }

  const user = await prisma.nguoiDung.findUnique({
    where: { ten_dang_nhap },
  });

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const valid = await bcrypt.compare(mat_khau, user.mat_khau);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = generateToken({
    ma_nguoi_dung: user.ma_nguoi_dung,
    ten_dang_nhap: user.ten_dang_nhap,
    vai_tro: user.vai_tro,
  });

  return res.json({ ok: true, user: { ...user, mat_khau: undefined }, token });
});
