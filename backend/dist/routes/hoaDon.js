"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hoaDonRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../utils/prisma");
const auth_1 = require("../middleware/auth");
const socket_1 = require("../utils/socket");
exports.hoaDonRouter = (0, express_1.Router)();
exports.hoaDonRouter.use(auth_1.authenticate);
exports.hoaDonRouter.get("/", async (req, res) => {
    const list = await prisma_1.prisma.hoaDon.findMany({
        include: {
            ban: true,
            khach_hang: true,
            chi_tiet: { include: { mon: true } },
        },
        orderBy: { ngay_tao: "desc" },
    });
    res.json({ ok: true, data: list });
});
exports.hoaDonRouter.get("/:id", async (req, res) => {
    const id = Number(req.params.id);
    const bill = await prisma_1.prisma.hoaDon.findUnique({
        where: { ma_hoa_don: id },
        include: {
            ban: true,
            khach_hang: true,
            chi_tiet: { include: { mon: true } },
        },
    });
    if (!bill)
        return res.status(404).json({ error: "Hóa đơn không tồn tại" });
    res.json({ ok: true, data: bill });
});
exports.hoaDonRouter.post("/", async (req, res) => {
    const { ma_ban, ma_khach_hang, chi_tiet } = req.body;
    const bill = await prisma_1.prisma.hoaDon.create({
        data: {
            ma_ban,
            ma_khach_hang,
            tong_tien: 0,
        },
    });
    await prisma_1.prisma.ban.update({
        where: { ma_ban },
        data: { trang_thai: "Có khách" },
    });
    if (Array.isArray(chi_tiet) && chi_tiet.length) {
        for (const item of chi_tiet) {
            await prisma_1.prisma.chiTietHoaDon.create({
                data: {
                    ma_hoa_don: bill.ma_hoa_don,
                    ma_mon: item.ma_mon,
                    so_luong: item.so_luong ?? 1,
                    ghi_chu: item.ghi_chu,
                },
            });
        }
    }
    const updated = await prisma_1.prisma.hoaDon.update({
        where: { ma_hoa_don: bill.ma_hoa_don },
        data: {
            tong_tien: await calculateBillTotal(bill.ma_hoa_don),
        },
    });
    emitBillUpdate(updated);
    res.json({ ok: true, data: updated });
});
exports.hoaDonRouter.patch("/:id", async (req, res) => {
    const id = Number(req.params.id);
    const { trang_thai, tach_tu_hoa_don_ma } = req.body;
    const updated = await prisma_1.prisma.hoaDon.update({
        where: { ma_hoa_don: id },
        data: { trang_thai, tach_tu_hoa_don_ma },
    });
    emitBillUpdate(updated);
    res.json({ ok: true, data: updated });
});
// Detail items
exports.hoaDonRouter.post("/:id/chitiet", async (req, res) => {
    const id = Number(req.params.id);
    const { ma_mon, so_luong, ghi_chu } = req.body;
    const detail = await prisma_1.prisma.chiTietHoaDon.create({
        data: {
            ma_hoa_don: id,
            ma_mon,
            so_luong: so_luong ?? 1,
            ghi_chu,
        },
    });
    const updatedBill = await prisma_1.prisma.hoaDon.update({
        where: { ma_hoa_don: id },
        data: { tong_tien: await calculateBillTotal(id) },
        include: { ban: true },
    });
    emitBillUpdate(updatedBill);
    res.json({ ok: true, data: detail });
});
exports.hoaDonRouter.patch("/:hoaDonId/chitiet/:chiTietId", async (req, res) => {
    const chiTietId = Number(req.params.chiTietId);
    const { so_luong, ghi_chu, trang_thai } = req.body;
    const updated = await prisma_1.prisma.chiTietHoaDon.update({
        where: { ma_chi_tiet: chiTietId },
        data: { so_luong, ghi_chu, trang_thai },
    });
    // Recalculate bill total
    const billId = Number(req.params.hoaDonId);
    const updatedBill = await prisma_1.prisma.hoaDon.update({
        where: { ma_hoa_don: billId },
        data: { tong_tien: await calculateBillTotal(billId) },
        include: { ban: true },
    });
    emitBillUpdate(updatedBill);
    res.json({ ok: true, data: updated });
});
exports.hoaDonRouter.post("/:id/pay", (0, auth_1.authorize)(["Quản lý", "Thu ngân"]), async (req, res) => {
    const id = Number(req.params.id);
    const bill = await prisma_1.prisma.hoaDon.findUnique({ where: { ma_hoa_don: id } });
    if (!bill)
        return res.status(404).json({ error: "Hóa đơn không tồn tại" });
    const updated = await prisma_1.prisma.hoaDon.update({
        where: { ma_hoa_don: id },
        data: { trang_thai: "Đã thanh toán" },
    });
    await prisma_1.prisma.ban.update({
        where: { ma_ban: bill.ma_ban },
        data: { trang_thai: "Trống" },
    });
    emitBillUpdate({ ...updated, ma_ban: bill.ma_ban });
    res.json({ ok: true, data: updated });
});
async function calculateBillTotal(ma_hoa_don) {
    const items = await prisma_1.prisma.chiTietHoaDon.findMany({
        where: { ma_hoa_don },
        include: { mon: true },
    });
    return items.reduce((total, item) => total + item.so_luong * (item.mon?.gia_ban ?? 0), 0);
}
function emitBillUpdate(bill) {
    try {
        const io = (0, socket_1.getIo)();
        io.to(`table:${bill.ma_ban}`).emit("bill_update", bill);
        io.to("kitchen").emit("bill_update", bill);
    }
    catch (err) {
        // socket not initialized or no clients
    }
}
//# sourceMappingURL=hoaDon.js.map