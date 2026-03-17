"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../utils/prisma");
const bcrypt_1 = __importDefault(require("bcrypt"));
const auth_1 = require("../middleware/auth");
exports.authRouter = (0, express_1.Router)();
// Register a new user (customer or staff)
exports.authRouter.post("/register", async (req, res) => {
    const { ten_dang_nhap, mat_khau, vai_tro, so_dien_thoai } = req.body;
    if (!ten_dang_nhap || !mat_khau || !vai_tro) {
        return res.status(400).json({ error: "ten_dang_nhap, mat_khau, vai_tro are required" });
    }
    const hashed = await bcrypt_1.default.hash(mat_khau, 10);
    const user = await prisma_1.prisma.nguoiDung.create({
        data: {
            ten_dang_nhap,
            mat_khau: hashed,
            vai_tro,
            so_dien_thoai,
        },
    });
    const token = (0, auth_1.generateToken)({
        ma_nguoi_dung: user.ma_nguoi_dung,
        ten_dang_nhap: user.ten_dang_nhap,
        vai_tro: user.vai_tro,
    });
    return res.json({ ok: true, user: { ...user, mat_khau: undefined }, token });
});
// Login and receive a JWT
exports.authRouter.post("/login", async (req, res) => {
    const { ten_dang_nhap, mat_khau } = req.body;
    if (!ten_dang_nhap || !mat_khau) {
        return res.status(400).json({ error: "ten_dang_nhap and mat_khau are required" });
    }
    const user = await prisma_1.prisma.nguoiDung.findUnique({
        where: { ten_dang_nhap },
    });
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }
    const valid = await bcrypt_1.default.compare(mat_khau, user.mat_khau);
    if (!valid) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = (0, auth_1.generateToken)({
        ma_nguoi_dung: user.ma_nguoi_dung,
        ten_dang_nhap: user.ten_dang_nhap,
        vai_tro: user.vai_tro,
    });
    return res.json({ ok: true, user: { ...user, mat_khau: undefined }, token });
});
//# sourceMappingURL=auth.js.map