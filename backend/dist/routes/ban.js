"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.banRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../utils/prisma");
const auth_1 = require("../middleware/auth");
exports.banRouter = (0, express_1.Router)();
exports.banRouter.get("/", async (req, res) => {
    const list = await prisma_1.prisma.ban.findMany({
        orderBy: { ma_ban: "asc" },
    });
    res.json({ ok: true, data: list });
});
exports.banRouter.get("/:id", async (req, res) => {
    const id = Number(req.params.id);
    const ban = await prisma_1.prisma.ban.findUnique({ where: { ma_ban: id } });
    if (!ban)
        return res.status(404).json({ error: "Bàn không tồn tại" });
    res.json({ ok: true, data: ban });
});
exports.banRouter.post("/", auth_1.authenticate, (0, auth_1.authorize)(["Quản lý", "Thu ngân"]), async (req, res) => {
    const { ten_ban, link_ma_qr, trang_thai } = req.body;
    const ban = await prisma_1.prisma.ban.create({
        data: {
            ten_ban,
            link_ma_qr,
            trang_thai: trang_thai ?? "Trống",
        },
    });
    res.json({ ok: true, data: ban });
});
exports.banRouter.patch("/:id", auth_1.authenticate, (0, auth_1.authorize)(["Quản lý", "Thu ngân"]), async (req, res) => {
    const id = Number(req.params.id);
    const { ten_ban, link_ma_qr, trang_thai } = req.body;
    const ban = await prisma_1.prisma.ban.update({
        where: { ma_ban: id },
        data: { ten_ban, link_ma_qr, trang_thai },
    });
    res.json({ ok: true, data: ban });
});
//# sourceMappingURL=ban.js.map