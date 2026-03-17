import { Router } from "express";
import { authRouter } from "./auth";
import { banRouter } from "./ban";
import { menuRouter } from "./menu";
import { hoaDonRouter } from "./hoaDon";
import { tinNhanRouter } from "./tinNhan";
import { adminRouter } from "./admin";

export const router = Router();

router.use("/auth", authRouter);
router.use("/ban", banRouter);
router.use("/menu", menuRouter);
router.use("/hoa-don", hoaDonRouter);
router.use("/tin-nhan", tinNhanRouter);
router.use("/admin", adminRouter);

router.get("/health", (req, res) => res.json({ ok: true }));
