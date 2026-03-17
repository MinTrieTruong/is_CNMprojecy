"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.menuRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../utils/prisma");
exports.menuRouter = (0, express_1.Router)();
exports.menuRouter.get("/danh-muc", async (req, res) => {
    const categories = await prisma_1.prisma.danhMuc.findMany({
        include: { mon: true },
        orderBy: { ma_danh_muc: "asc" },
    });
    res.json({ ok: true, data: categories });
});
exports.menuRouter.post("/danh-muc", async (req, res) => {
    const { ten_danh_muc } = req.body;
    const category = await prisma_1.prisma.danhMuc.create({ data: { ten_danh_muc } });
    res.json({ ok: true, data: category });
});
exports.menuRouter.get("/mon", async (req, res) => {
    const list = await prisma_1.prisma.mon.findMany({
        include: { danh_muc: true },
        orderBy: { ma_mon: "asc" },
    });
    res.json({ ok: true, data: list });
});
exports.menuRouter.post("/mon", async (req, res) => {
    const { ma_danh_muc, ten_mon, gia_ban, link_anh, dang_ban } = req.body;
    const mon = await prisma_1.prisma.mon.create({
        data: {
            ma_danh_muc,
            ten_mon,
            gia_ban,
            link_anh,
            dang_ban: dang_ban ?? true,
        },
    });
    res.json({ ok: true, data: mon });
});
exports.menuRouter.patch("/mon/:id", async (req, res) => {
    const id = Number(req.params.id);
    const { ten_mon, gia_ban, link_anh, dang_ban, ma_danh_muc } = req.body;
    const mon = await prisma_1.prisma.mon.update({
        where: { ma_mon: id },
        data: { ten_mon, gia_ban, link_anh, dang_ban, ma_danh_muc },
    });
    res.json({ ok: true, data: mon });
});
//# sourceMappingURL=menu.js.map