import { Router } from "express";
import { prisma } from "../utils/prisma";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";
import { getIo } from "../utils/socket";

export const hoaDonRouter = Router();

hoaDonRouter.use(authenticate);

hoaDonRouter.get("/", async (req, res) => {
  const list = await prisma.hoaDon.findMany({
    include: {
      ban: true,
      khach_hang: true,
      chi_tiet: { include: { mon: true } },
    },
    orderBy: { ngay_tao: "desc" },
  });
  res.json({ ok: true, data: list });
});

hoaDonRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const bill = await prisma.hoaDon.findUnique({
    where: { ma_hoa_don: id },
    include: {
      ban: true,
      khach_hang: true,
      chi_tiet: { include: { mon: true } },
    },
  });
  if (!bill) return res.status(404).json({ error: "Hóa đơn không tồn tại" });
  res.json({ ok: true, data: bill });
});

hoaDonRouter.post("/", async (req, res) => {
  const { ma_ban, ma_khach_hang, chi_tiet } = req.body;

  const bill = await prisma.hoaDon.create({
    data: {
      ma_ban,
      ma_khach_hang,
      tong_tien: 0,
    },
  });

  await prisma.ban.update({
    where: { ma_ban },
    data: { trang_thai: "Có khách" },
  });

  if (Array.isArray(chi_tiet) && chi_tiet.length) {
    for (const item of chi_tiet) {
      await prisma.chiTietHoaDon.create({
        data: {
          ma_hoa_don: bill.ma_hoa_don,
          ma_mon: item.ma_mon,
          so_luong: item.so_luong ?? 1,
          ghi_chu: item.ghi_chu,
        },
      });
    }
  }

  const updated = await prisma.hoaDon.update({
    where: { ma_hoa_don: bill.ma_hoa_don },
    data: {
      tong_tien: await calculateBillTotal(bill.ma_hoa_don),
    },
  });

  emitBillUpdate(updated);

  res.json({ ok: true, data: updated });
});

hoaDonRouter.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { trang_thai, tach_tu_hoa_don_ma } = req.body;

  const updated = await prisma.hoaDon.update({
    where: { ma_hoa_don: id },
    data: { trang_thai, tach_tu_hoa_don_ma },
  });

  emitBillUpdate(updated);

  res.json({ ok: true, data: updated });
});

// Detail items
hoaDonRouter.post("/:id/chitiet", async (req, res) => {
  const id = Number(req.params.id);
  const { ma_mon, so_luong, ghi_chu } = req.body;

  const detail = await prisma.chiTietHoaDon.create({
    data: {
      ma_hoa_don: id,
      ma_mon,
      so_luong: so_luong ?? 1,
      ghi_chu,
    },
  });

  const updatedBill = await prisma.hoaDon.update({
    where: { ma_hoa_don: id },
    data: { tong_tien: await calculateBillTotal(id) },
    include: { ban: true },
  });

  emitBillUpdate(updatedBill);

  res.json({ ok: true, data: detail });
});

hoaDonRouter.patch("/:hoaDonId/chitiet/:chiTietId", async (req, res) => {
  const chiTietId = Number(req.params.chiTietId);
  const { so_luong, ghi_chu, trang_thai } = req.body;

  const updated = await prisma.chiTietHoaDon.update({
    where: { ma_chi_tiet: chiTietId },
    data: { so_luong, ghi_chu, trang_thai },
  });

  // Recalculate bill total
  const billId = Number(req.params.hoaDonId);
  const updatedBill = await prisma.hoaDon.update({
    where: { ma_hoa_don: billId },
    data: { tong_tien: await calculateBillTotal(billId) },
    include: { ban: true },
  });

  emitBillUpdate(updatedBill);

  res.json({ ok: true, data: updated });
});

hoaDonRouter.post("/:id/pay", authorize(["Quản lý", "Thu ngân"]), async (req, res) => {
  const id = Number(req.params.id);
  const bill = await prisma.hoaDon.findUnique({ where: { ma_hoa_don: id } });
  if (!bill) return res.status(404).json({ error: "Hóa đơn không tồn tại" });

  const updated = await prisma.hoaDon.update({
    where: { ma_hoa_don: id },
    data: { trang_thai: "Đã thanh toán" },
  });

  await prisma.ban.update({
    where: { ma_ban: bill.ma_ban },
    data: { trang_thai: "Trống" },
  });

  emitBillUpdate({ ...updated, ma_ban: bill.ma_ban });

  res.json({ ok: true, data: updated });
});

async function calculateBillTotal(ma_hoa_don: number) {
  const items = await prisma.chiTietHoaDon.findMany({
    where: { ma_hoa_don },
    include: { mon: true },
  });
  return items.reduce((total, item) => total + item.so_luong * (item.mon?.gia_ban ?? 0), 0);
}

function emitBillUpdate(bill: any) {
  try {
    const io = getIo();
    io.to(`table:${bill.ma_ban}`).emit("bill_update", bill);
    io.to("kitchen").emit("bill_update", bill);
  } catch (err) {
    // socket not initialized or no clients
  }
}
