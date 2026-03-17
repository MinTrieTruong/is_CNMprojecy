import { Router } from "express";
import { prisma } from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

export const banRouter = Router();

banRouter.get("/", async (req, res) => {
  const list = await prisma.ban.findMany({
    orderBy: { ma_ban: "asc" },
  });
  res.json({ ok: true, data: list });
});

banRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const ban = await prisma.ban.findUnique({ where: { ma_ban: id } });
  if (!ban) return res.status(404).json({ error: "Bàn không tồn tại" });
  res.json({ ok: true, data: ban });
});

banRouter.post("/", authenticate, authorize(["Quản lý", "Thu ngân"]), async (req, res) => {
  const { ten_ban, link_ma_qr, trang_thai } = req.body;
  const ban = await prisma.ban.create({
    data: {
      ten_ban,
      link_ma_qr,
      trang_thai: trang_thai ?? "Trống",
    },
  });
  res.json({ ok: true, data: ban });
});

banRouter.patch("/:id", authenticate, authorize(["Quản lý", "Thu ngân"]), async (req, res) => {
  const id = Number(req.params.id);
  const { ten_ban, link_ma_qr, trang_thai } = req.body;
  const ban = await prisma.ban.update({
    where: { ma_ban: id },
    data: { ten_ban, link_ma_qr, trang_thai },
  });
  res.json({ ok: true, data: ban });
});
