import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function createTestOrders() {
  try {
    // Tạo một số đơn hàng mẫu
    const orders = [
      {
        ma_ban: 1,
        chi_tiet: [
          { ma_mon: 1, so_luong: 2 }, // Cà phê đen
          { ma_mon: 2, so_luong: 1 }, // Trà sữa trân châu
        ],
      },
      {
        ma_ban: 2,
        chi_tiet: [
          { ma_mon: 3, so_luong: 3 }, // Bánh mì thịt
          { ma_mon: 1, so_luong: 1 }, // Cà phê đen
        ],
      },
      {
        ma_ban: 3,
        chi_tiet: [
          { ma_mon: 2, so_luong: 2 }, // Trà sữa trân châu
          { ma_mon: 4, so_luong: 1 }, // Sinh tố bơ
        ],
      },
    ];

    for (const orderData of orders) {
      // Tạo hóa đơn
      const hoaDon = await prisma.hoaDon.create({
        data: {
          ma_ban: orderData.ma_ban,
          trang_thai: "da_thanh_toan",
        },
      });

      // Tạo chi tiết hóa đơn
      for (const item of orderData.chi_tiet) {
        const mon = await prisma.mon.findUnique({
          where: { ma_mon: item.ma_mon },
        });

        if (mon) {
          await prisma.chiTietHoaDon.create({
            data: {
              ma_hoa_don: hoaDon.ma_hoa_don,
              ma_mon: item.ma_mon,
              so_luong: item.so_luong,
              trang_thai: "hoan_thanh",
            },
          });
        }
      }

      // Cập nhật tổng tiền
      const total = await prisma.chiTietHoaDon.aggregate({
        where: { ma_hoa_don: hoaDon.ma_hoa_don },
        _sum: { so_luong: true },
      });

      // Tính tổng tiền thủ công
      const details = await prisma.chiTietHoaDon.findMany({
        where: { ma_hoa_don: hoaDon.ma_hoa_don },
        include: { mon: true },
      });

      const totalAmount = details.reduce((sum, detail) => {
        return sum + (detail.so_luong * (detail.mon?.gia_ban || 0));
      }, 0);

      await prisma.hoaDon.update({
        where: { ma_hoa_don: hoaDon.ma_hoa_don },
        data: { tong_tien: totalAmount },
      });
    }

    console.log("Test orders created successfully");
  } catch (error) {
    console.error("Error creating test orders:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestOrders();