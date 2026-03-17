import { Router, Request, Response } from "express";
import { prisma } from "../utils/prisma";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";
import bcrypt from "bcrypt";

export const adminRouter = Router();

// Middleware: chỉ admin mới có thể access
adminRouter.use(authenticate);
adminRouter.use(authorize(["Quản lý"]));

// ===== QUẢN LÝ NHÂN VIÊN =====

// Lấy danh sách nhân viên
adminRouter.get("/nhan-vien", async (req: AuthRequest, res: Response) => {
  try {
    const staff = await prisma.nguoiDung.findMany({
      select: {
        ma_nguoi_dung: true,
        ten_dang_nhap: true,
        so_dien_thoai: true,
        vai_tro: true,
        ngay_tao: true,
      },
    });
    res.json({ ok: true, data: staff });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Thêm nhân viên
adminRouter.post("/nhan-vien", async (req: AuthRequest, res: Response) => {
  const { ten_dang_nhap, mat_khau, vai_tro, so_dien_thoai } = req.body;
  try {
    if (!ten_dang_nhap || !mat_khau || !vai_tro) {
      return res.status(400).json({ ok: false, message: "Thiếu thông tin bắt buộc" });
    }

    const hashedPassword = await bcrypt.hash(mat_khau, 10);
    const user = await prisma.nguoiDung.create({
      data: {
        ten_dang_nhap,
        mat_khau: hashedPassword,
        vai_tro,
        so_dien_thoai,
      },
    });

    res.status(201).json({ ok: true, data: user });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Cập nhật nhân viên
adminRouter.put("/nhan-vien/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { ten_dang_nhap, vai_tro, so_dien_thoai } = req.body;
  try {
    const user = await prisma.nguoiDung.update({
      where: { ma_nguoi_dung: parseInt(id) },
      data: {
        ten_dang_nhap,
        vai_tro,
        so_dien_thoai,
      },
    });

    res.json({ ok: true, data: user });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Xóa nhân viên
adminRouter.delete("/nhan-vien/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.nguoiDung.delete({
      where: { ma_nguoi_dung: parseInt(id) },
    });

    res.json({ ok: true, message: "Xóa nhân viên thành công" });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// ===== QUẢN LÝ BÀN =====

// Lấy danh sách bàn
adminRouter.get("/ban", async (req: AuthRequest, res: Response) => {
  try {
    const bans = await prisma.ban.findMany();
    res.json({ ok: true, data: bans });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Thêm bàn
adminRouter.post("/ban", async (req: AuthRequest, res: Response) => {
  const { ten_ban, link_ma_qr } = req.body;
  try {
    if (!ten_ban) {
      return res.status(400).json({ ok: false, message: "Thiếu tên bàn" });
    }

    const ban = await prisma.ban.create({
      data: {
        ten_ban,
        link_ma_qr,
      },
    });

    res.status(201).json({ ok: true, data: ban });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Cập nhật bàn
adminRouter.put("/ban/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { ten_ban, link_ma_qr } = req.body;
  try {
    const ban = await prisma.ban.update({
      where: { ma_ban: parseInt(id) },
      data: {
        ten_ban,
        link_ma_qr,
      },
    });

    res.json({ ok: true, data: ban });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Xóa bàn
adminRouter.delete("/ban/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.ban.delete({
      where: { ma_ban: parseInt(id) },
    });

    res.json({ ok: true, message: "Xóa bàn thành công" });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Lấy danh sách menu
adminRouter.get("/menu", async (req: AuthRequest, res: Response) => {
  try {
    const menu = await prisma.mon.findMany({
      include: { danh_muc: true },
    });
    res.json({ ok: true, data: menu });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Thêm món
adminRouter.post("/menu", async (req: AuthRequest, res: Response) => {
  const { ten_mon, ma_danh_muc, gia_ban, dang_ban } = req.body;
  try {
    if (!ten_mon || !ma_danh_muc || !gia_ban) {
      return res.status(400).json({ ok: false, message: "Thiếu thông tin bắt buộc" });
    }

    const dish = await prisma.mon.create({
      data: {
        ten_mon,
        ma_danh_muc,
        gia_ban,
        dang_ban: dang_ban ?? true,
      },
      include: { danh_muc: true },
    });

    res.status(201).json({ ok: true, data: dish });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Cập nhật món
adminRouter.put("/menu/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { ten_mon, ma_danh_muc, gia_ban, dang_ban } = req.body;
  try {
    const dish = await prisma.mon.update({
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
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Xóa món
adminRouter.delete("/menu/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.mon.delete({
      where: { ma_mon: parseInt(id) },
    });

    res.json({ ok: true, message: "Xóa món thành công" });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// ===== BÁO CÁO =====

// Báo cáo doanh thu theo ngày
adminRouter.get("/reports/revenue", async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    const whereClause: any = {};
    if (startDate && endDate) {
      whereClause.ngay_tao = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    }

    const revenue = await prisma.hoaDon.aggregate({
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
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Báo cáo món bán chạy
adminRouter.get("/reports/popular-items", async (req: AuthRequest, res: Response) => {
  try {
    const { limit = 10 } = req.query;

    const popularItems = await prisma.chiTietHoaDon.groupBy({
      by: ["ma_mon"],
      _sum: {
        so_luong: true,
      },
      orderBy: {
        _sum: {
          so_luong: "desc",
        },
      },
      take: parseInt(limit as string),
    });

    // Lấy thông tin món
    const itemsWithDetails = await Promise.all(
      popularItems.map(async (item) => {
        const mon = await prisma.mon.findUnique({
          where: { ma_mon: item.ma_mon },
          include: { danh_muc: true },
        });
        return {
          ...mon,
          totalSold: item._sum.so_luong,
        };
      })
    );

    res.json({ ok: true, data: itemsWithDetails });
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// Báo cáo theo danh mục
adminRouter.get("/reports/categories", async (req: AuthRequest, res: Response) => {
  try {
    const categoryStats = await prisma.chiTietHoaDon.groupBy({
      by: ["ma_mon"],
      _sum: {
        so_luong: true,
      },
    });

    // Group by category and calculate revenue
    const categoryMap = new Map();

    for (const item of categoryStats) {
      const mon = await prisma.mon.findUnique({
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
  } catch (error: any) {
    res.status(500).json({ ok: false, message: error.message });
  }
});
