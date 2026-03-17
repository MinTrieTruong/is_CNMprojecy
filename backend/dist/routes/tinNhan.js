"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tinNhanRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../utils/prisma");
exports.tinNhanRouter = (0, express_1.Router)();
// Get messages for a table
// Optional query: ?ma_ban=1
exports.tinNhanRouter.get("/", async (req, res) => {
    const ma_ban = req.query.ma_ban ? Number(req.query.ma_ban) : undefined;
    const where = ma_ban ? { ma_ban } : undefined;
    const messages = await prisma_1.prisma.tinNhan.findMany({
        where,
        orderBy: { thoi_gian_gui: "asc" },
    });
    res.json({ ok: true, data: messages });
});
// Create a new message
exports.tinNhanRouter.post("/", async (req, res) => {
    const { ma_ban, nguoi_gui, noi_dung } = req.body;
    const msg = await prisma_1.prisma.tinNhan.create({
        data: {
            ma_ban,
            nguoi_gui,
            noi_dung,
        },
    });
    res.json({ ok: true, data: msg });
});
//# sourceMappingURL=tinNhan.js.map