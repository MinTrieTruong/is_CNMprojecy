"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const auth_1 = require("./auth");
const ban_1 = require("./ban");
const menu_1 = require("./menu");
const hoaDon_1 = require("./hoaDon");
const tinNhan_1 = require("./tinNhan");
const admin_1 = require("./admin");
exports.router = (0, express_1.Router)();
exports.router.use("/auth", auth_1.authRouter);
exports.router.use("/ban", ban_1.banRouter);
exports.router.use("/menu", menu_1.menuRouter);
exports.router.use("/hoa-don", hoaDon_1.hoaDonRouter);
exports.router.use("/tin-nhan", tinNhan_1.tinNhanRouter);
exports.router.use("/admin", admin_1.adminRouter);
exports.router.get("/health", (req, res) => res.json({ ok: true }));
//# sourceMappingURL=index.js.map