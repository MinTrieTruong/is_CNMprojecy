import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../src/utils/prisma";

async function main() {
  const password = await bcrypt.hash("123456", 10);

  const admin = await prisma.nguoiDung.upsert({
    where: { ten_dang_nhap: "admin" },
    update: {},
    create: {
      ten_dang_nhap: "admin",
      mat_khau: password,
      vai_tro: "Quản lý",
      so_dien_thoai: "0900000000",
    },
  });

  const cashier = await prisma.nguoiDung.upsert({
    where: { ten_dang_nhap: "thu-ngan" },
    update: {},
    create: {
      ten_dang_nhap: "thu-ngan",
      mat_khau: password,
      vai_tro: "Thu ngân",
      so_dien_thoai: "0900000001",
    },
  });

  const barista = await prisma.nguoiDung.upsert({
    where: { ten_dang_nhap: "pha-che" },
    update: {},
    create: {
      ten_dang_nhap: "pha-che",
      mat_khau: password,
      vai_tro: "Pha chế",
      so_dien_thoai: "0900000002",
    },
  });

  const serverGuy1 = await prisma.nguoiDung.upsert({
    where: { ten_dang_nhap: "phuc-vu-1" },
    update: {},
    create: {
      ten_dang_nhap: "phuc-vu-1",
      mat_khau: password,
      vai_tro: "Phục vụ",
      so_dien_thoai: "0900000003",
    },
  });

  const serverGuy2 = await prisma.nguoiDung.upsert({
    where: { ten_dang_nhap: "phuc-vu-2" },
    update: {},
    create: {
      ten_dang_nhap: "phuc-vu-2",
      mat_khau: password,
      vai_tro: "Phục vụ",
      so_dien_thoai: "0900000004",
    },
  });

  const tables = Array.from({ length: 12 }, (_, i) => `Bàn ${i + 1}`).map((ten_ban) =>
    prisma.ban.upsert({
      where: { ten_ban },
      update: {},
      create: { ten_ban, trang_thai: "Trống" },
    })
  );

  await Promise.all(tables);

  const categories = ["Cà phê", "Trà sữa", "Bánh"].map((ten_danh_muc) =>
    prisma.danhMuc.upsert({
      where: { ten_danh_muc },
      update: {},
      create: { ten_danh_muc },
    })
  );

  const [cafe, traSua, banh] = await Promise.all(categories);

    prisma.mon.upsert({
      where: { ten_mon: "Cà phê sữa" },
      update: {},
      create: {
        ten_mon: "Cà phê sữa",
        ma_danh_muc: cafe.ma_danh_muc,
        gia_ban: 35000,
        dang_ban: true,
        link_anh: "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?w=300",
      },
    }),
    prisma.mon.upsert({
      where: { ten_mon: "Cà phê đen" },
      update: {},
      create: {
        ten_mon: "Cà phê đen",
        ma_danh_muc: cafe.ma_danh_muc,
        gia_ban: 30000,
        dang_ban: true,
        link_anh: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=300",
      },
    }),
    prisma.mon.upsert({
      where: { ten_mon: "Cà phê đá" },
      update: {},
      create: {
        ten_mon: "Cà phê đá",
        ma_danh_muc: cafe.ma_danh_muc,
        gia_ban: 32000,
        dang_ban: true,
        link_anh: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300",
      },
    }),
    prisma.mon.upsert({
      where: { ten_mon: "Cà phê sữa đá" },
      update: {},
      create: {
        ten_mon: "Cà phê sữa đá",
        ma_danh_muc: cafe.ma_danh_muc,
        gia_ban: 38000,
        dang_ban: true,
        link_anh: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300",
      },
    }),
    prisma.mon.upsert({
      where: { ten_mon: "Trà sữa trân châu" },
      update: {},
      create: {
        ten_mon: "Trà sữa trân châu",
        ma_danh_muc: traSua.ma_danh_muc,
        gia_ban: 45000,
        dang_ban: true,
        link_anh: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=300",
      },
    }),
    prisma.mon.upsert({
      where: { ten_mon: "Trà sữa thạch" },
      update: {},
      create: {
        ten_mon: "Trà sữa thạch",
        ma_danh_muc: traSua.ma_danh_muc,
        gia_ban: 48000,
        dang_ban: true,
        link_anh: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300",
      },
    }),
    prisma.mon.upsert({
      where: { ten_mon: "Bánh mì" },
      update: {},
      create: {
        ten_mon: "Bánh mì",
        ma_danh_muc: banh.ma_danh_muc,
        gia_ban: 25000,
        dang_ban: true,
        link_anh: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300",
      },
    }),
    prisma.mon.upsert({
      where: { ten_mon: "Bánh nướng" },
      update: {},
      create: {
        ten_mon: "Bánh nướng",
        ma_danh_muc: banh.ma_danh_muc,
        gia_ban: 30000,
        dang_ban: true,
        link_anh: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300",
      },
    }),

  console.log("Seed completed", { admin: admin.ten_dang_nhap, cashier: cashier.ten_dang_nhap, barista: barista.ten_dang_nhap });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
