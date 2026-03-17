import { Router } from "express";
import { prisma } from "../utils/prisma";

export const tinNhanRouter = Router();

// Get messages for a table
// Optional query: ?ma_ban=1

tinNhanRouter.get("/", async (req, res) => {
  const ma_ban = req.query.ma_ban ? Number(req.query.ma_ban) : undefined;
  const where = ma_ban ? { ma_ban } : undefined;

  const messages = await prisma.tinNhan.findMany({
    where,
    orderBy: { thoi_gian_gui: "asc" },
  });

  res.json({ ok: true, data: messages });
});

// Create a new message
tinNhanRouter.post("/", async (req, res) => {
  const { ma_ban, nguoi_gui, noi_dung } = req.body;
  const msg = await prisma.tinNhan.create({
    data: {
      ma_ban,
      nguoi_gui,
      noi_dung,
    },
  });
  res.json({ ok: true, data: msg });
});
