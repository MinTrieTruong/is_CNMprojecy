"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../utils/prisma");
const auth_1 = require("../middleware/auth");
const bcrypt_1 = __importDefault(require("bcrypt"));
exports.adminRouter = (0, express_1.Router)();
// Middleware: chỉ admin mới có thể access
exports.adminRouter.use(auth_1.authenticate);
exports.adminRouter.use((0, auth_1.authorize)(["Quản lý"]));
// ===== QUẢN LÝ NHÂN VIÊN =====
// Lấy danh sách nhân viên
exports.adminRouter.get("/nhan-vien", async (req, res) => {
    try {
        const staff = await prisma_1.prisma.nguoiDung.findMany({
            select: {
                ma_nguoi_dung: true,
                ten_dang_nhap: true,
                so_dien_thoai: true,
                vai_tro: true,
                ngay_tao: true,
            },
        });
        res.json({ ok: true, data: staff });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Thêm nhân viên
exports.adminRouter.post("/nhan-vien", async (req, res) => {
    const { ten_dang_nhap, mat_khau, vai_tro, so_dien_thoai } = req.body;
    try {
        if (!ten_dang_nhap || !mat_khau || !vai_tro) {
            return res.status(400).json({ ok: false, message: "Thiếu thông tin bắt buộc" });
        }
        const hashedPassword = await bcrypt_1.default.hash(mat_khau, 10);
        const user = await prisma_1.prisma.nguoiDung.create({
            data: {
                ten_dang_nhap,
                mat_khau: hashedPassword,
                vai_tro,
                so_dien_thoai,
            },
        });
        res.status(201).json({ ok: true, data: user });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Cập nhật nhân viên
exports.adminRouter.put("/nhan-vien/:id", async (req, res) => {
    const { id } = req.params;
    const { ten_dang_nhap, vai_tro, so_dien_thoai } = req.body;
    try {
        const user = await prisma_1.prisma.nguoiDung.update({
            where: { ma_nguoi_dung: parseInt(id) },
            data: {
                ten_dang_nhap,
                vai_tro,
                so_dien_thoai,
            },
        });
        res.json({ ok: true, data: user });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Xóa nhân viên
exports.adminRouter.delete("/nhan-vien/:id", async (req, res) => {
    const { id } = req.params;
    try {
        await prisma_1.prisma.nguoiDung.delete({
            where: { ma_nguoi_dung: parseInt(id) },
        });
        res.json({ ok: true, message: "Xóa nhân viên thành công" });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// ===== QUẢN LÝ BÀN =====
// Lấy danh sách bàn
exports.adminRouter.get("/ban", async (req, res) => {
    try {
        const bans = await prisma_1.prisma.ban.findMany();
        res.json({ ok: true, data: bans });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Thêm bàn
exports.adminRouter.post("/ban", async (req, res) => {
    const { ten_ban, link_ma_qr } = req.body;
    try {
        if (!ten_ban) {
            return res.status(400).json({ ok: false, message: "Thiếu tên bàn" });
        }
        const ban = await prisma_1.prisma.ban.create({
            data: {
                ten_ban,
                link_ma_qr,
            },
        });
        res.status(201).json({ ok: true, data: ban });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Cập nhật bàn
exports.adminRouter.put("/ban/:id", async (req, res) => {
    const { id } = req.params;
    const { ten_ban, link_ma_qr } = req.body;
    try {
        const ban = await prisma_1.prisma.ban.update({
            where: { ma_ban: parseInt(id) },
            data: {
                ten_ban,
                link_ma_qr,
            },
        });
        res.json({ ok: true, data: ban });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Xóa bàn
exports.adminRouter.delete("/ban/:id", async (req, res) => {
    const { id } = req.params;
    try {
        await prisma_1.prisma.ban.delete({
            where: { ma_ban: parseInt(id) },
        });
        res.json({ ok: true, message: "Xóa bàn thành công" });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Lấy danh sách menu
exports.adminRouter.get("/menu", async (req, res) => {
    try {
        const menu = await prisma_1.prisma.mon.findMany({
            include: { danh_muc: true },
        });
        res.json({ ok: true, data: menu });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Thêm món
exports.adminRouter.post("/menu", async (req, res) => {
    const { ten_mon, ma_danh_muc, gia_ban, dang_ban } = req.body;
    try {
        if (!ten_mon || !ma_danh_muc || !gia_ban) {
            return res.status(400).json({ ok: false, message: "Thiếu thông tin bắt buộc" });
        }
        const dish = await prisma_1.prisma.mon.create({
            data: {
                ten_mon,
                ma_danh_muc,
                gia_ban,
                dang_ban: dang_ban ?? true,
            },
            include: { danh_muc: true },
        });
        res.status(201).json({ ok: true, data: dish });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Cập nhật món
exports.adminRouter.put("/menu/:id", async (req, res) => {
    const { id } = req.params;
    const { ten_mon, ma_danh_muc, gia_ban, dang_ban } = req.body;
    try {
        const dish = await prisma_1.prisma.mon.update({
            where: { ma_mon: parseInt(id) },
            data: {
                ten_mon,
                ma_danh_muc,
                gia_ban,
                dang_ban,
            },
            include: { danh_muc: true },
        });
        res.json({ ok: true, data: dish });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Xóa món
exports.adminRouter.delete("/menu/:id", async (req, res) => {
    const { id } = req.params;
    try {
        await prisma_1.prisma.mon.delete({
            where: { ma_mon: parseInt(id) },
        });
        res.json({ ok: true, message: "Xóa món thành công" });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// ===== BÁO CÁO =====
// Báo cáo doanh thu theo ngày
exports.adminRouter.get("/reports/revenue", async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const whereClause = {};
        if (startDate && endDate) {
            whereClause.ngay_tao = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }
        const revenue = await prisma_1.prisma.hoaDon.aggregate({
            where: {
                ...whereClause,
                trang_thai: "da_thanh_toan",
            },
            _sum: {
                tong_tien: true,
            },
            _count: true,
        });
        res.json({
            ok: true,
            data: {
                totalRevenue: revenue._sum.tong_tien || 0,
                totalOrders: revenue._count,
            },
        });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Báo cáo món bán chạy
exports.adminRouter.get("/reports/popular-items", async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const popularItems = await prisma_1.prisma.chiTietHoaDon.groupBy({
            by: ["ma_mon"],
            _sum: {
                so_luong: true,
            },
            orderBy: {
                _sum: {
                    so_luong: "desc",
                },
            },
            take: parseInt(limit),
        });
        // Lấy thông tin món
        const itemsWithDetails = await Promise.all(popularItems.map(async (item) => {
            const mon = await prisma_1.prisma.mon.findUnique({
                where: { ma_mon: item.ma_mon },
                include: { danh_muc: true },
            });
            return {
                ...mon,
                totalSold: item._sum.so_luong,
            };
        }));
        res.json({ ok: true, data: itemsWithDetails });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
// Báo cáo theo danh mục
exports.adminRouter.get("/reports/categories", async (req, res) => {
    try {
        const categoryStats = await prisma_1.prisma.chiTietHoaDon.groupBy({
            by: ["ma_mon"],
            _sum: {
                so_luong: true,
            },
        });
        // Group by category and calculate revenue
        const categoryMap = new Map();
        for (const item of categoryStats) {
            const mon = await prisma_1.prisma.mon.findUnique({
                where: { ma_mon: item.ma_mon },
                include: { danh_muc: true },
            });
            if (mon?.danh_muc) {
                const catName = mon.danh_muc.ten_danh_muc;
                if (!categoryMap.has(catName)) {
                    categoryMap.set(catName, {
                        category: catName,
                        totalSold: 0,
                        totalRevenue: 0,
                    });
                }
                const cat = categoryMap.get(catName);
                const quantity = item._sum?.so_luong || 0;
                cat.totalSold += quantity;
                cat.totalRevenue += quantity * mon.gia_ban;
            }
        }
        res.json({ ok: true, data: Array.from(categoryMap.values()) });
    }
    catch (error) {
        res.status(500).json({ ok: false, message: error.message });
    }
});
//# sourceMappingURL=admin.js.map