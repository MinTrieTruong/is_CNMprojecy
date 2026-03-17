-- CreateTable
CREATE TABLE "NguoiDung" (
    "ma_nguoi_dung" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ten_dang_nhap" TEXT NOT NULL,
    "so_dien_thoai" TEXT,
    "mat_khau" TEXT NOT NULL,
    "vai_tro" TEXT NOT NULL,
    "diem_tich_luy" INTEGER NOT NULL DEFAULT 0,
    "ngay_tao" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Ban" (
    "ma_ban" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ten_ban" TEXT NOT NULL,
    "link_ma_qr" TEXT,
    "trang_thai" TEXT NOT NULL DEFAULT 'Trống'
);

-- CreateTable
CREATE TABLE "DanhMuc" (
    "ma_danh_muc" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ten_danh_muc" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Mon" (
    "ma_mon" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma_danh_muc" INTEGER NOT NULL,
    "ten_mon" TEXT NOT NULL,
    "gia_ban" REAL NOT NULL,
    "link_anh" TEXT,
    "dang_ban" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "Mon_ma_danh_muc_fkey" FOREIGN KEY ("ma_danh_muc") REFERENCES "DanhMuc" ("ma_danh_muc") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "NguyenLieu" (
    "ma_nguyen_lieu" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ten_nguyen_lieu" TEXT NOT NULL,
    "don_vi_tinh" TEXT NOT NULL,
    "ton_kho_hien_tai" REAL NOT NULL DEFAULT 0,
    "ton_kho_toi_thieu" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "CongThuc" (
    "ma_cong_thuc" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma_mon" INTEGER NOT NULL,
    "ma_nguyen_lieu" INTEGER NOT NULL,
    "so_luong_can" REAL NOT NULL,
    CONSTRAINT "CongThuc_ma_mon_fkey" FOREIGN KEY ("ma_mon") REFERENCES "Mon" ("ma_mon") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "CongThuc_ma_nguyen_lieu_fkey" FOREIGN KEY ("ma_nguyen_lieu") REFERENCES "NguyenLieu" ("ma_nguyen_lieu") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HoaDon" (
    "ma_hoa_don" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma_ban" INTEGER NOT NULL,
    "ma_khach_hang" INTEGER,
    "tong_tien" REAL NOT NULL DEFAULT 0,
    "trang_thai" TEXT NOT NULL DEFAULT 'Chờ xác nhận',
    "tach_tu_hoa_don_ma" INTEGER,
    "ngay_tao" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HoaDon_ma_ban_fkey" FOREIGN KEY ("ma_ban") REFERENCES "Ban" ("ma_ban") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "HoaDon_ma_khach_hang_fkey" FOREIGN KEY ("ma_khach_hang") REFERENCES "NguoiDung" ("ma_nguoi_dung") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChiTietHoaDon" (
    "ma_chi_tiet" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma_hoa_don" INTEGER NOT NULL,
    "ma_mon" INTEGER NOT NULL,
    "so_luong" INTEGER NOT NULL DEFAULT 1,
    "ghi_chu" TEXT,
    "trang_thai" TEXT NOT NULL DEFAULT 'Đang chờ',
    CONSTRAINT "ChiTietHoaDon_ma_hoa_don_fkey" FOREIGN KEY ("ma_hoa_don") REFERENCES "HoaDon" ("ma_hoa_don") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ChiTietHoaDon_ma_mon_fkey" FOREIGN KEY ("ma_mon") REFERENCES "Mon" ("ma_mon") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TinNhan" (
    "ma_tin_nhan" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma_ban" INTEGER NOT NULL,
    "nguoi_gui" TEXT NOT NULL,
    "noi_dung" TEXT NOT NULL,
    "thoi_gian_gui" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TinNhan_ma_ban_fkey" FOREIGN KEY ("ma_ban") REFERENCES "Ban" ("ma_ban") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LichSuKho" (
    "ma_giao_dich" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma_nguyen_lieu" INTEGER NOT NULL,
    "ma_nguoi_dung" INTEGER NOT NULL,
    "loai_giao_dich" TEXT NOT NULL,
    "so_luong" REAL NOT NULL,
    "ghi_chu" TEXT,
    "ngay_tao" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LichSuKho_ma_nguyen_lieu_fkey" FOREIGN KEY ("ma_nguyen_lieu") REFERENCES "NguyenLieu" ("ma_nguyen_lieu") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "LichSuKho_ma_nguoi_dung_fkey" FOREIGN KEY ("ma_nguoi_dung") REFERENCES "NguoiDung" ("ma_nguoi_dung") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "KiemKeKho" (
    "ma_kiem_ke" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma_nguyen_lieu" INTEGER NOT NULL,
    "ton_kho_ly_thuyet" REAL NOT NULL,
    "ton_kho_thuc_te" REAL NOT NULL,
    "do_lech" REAL NOT NULL,
    "ly_do_lech" TEXT,
    CONSTRAINT "KiemKeKho_ma_nguyen_lieu_fkey" FOREIGN KEY ("ma_nguyen_lieu") REFERENCES "NguyenLieu" ("ma_nguyen_lieu") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SoQuy" (
    "ma_giao_dich" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "loai_giao_dich" TEXT NOT NULL,
    "hang_muc" TEXT NOT NULL,
    "so_tien" REAL NOT NULL,
    "ma_tham_chieu" TEXT,
    "ghi_chu" TEXT,
    "ngay_ghi_nhan" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "NguoiDung_ten_dang_nhap_key" ON "NguoiDung"("ten_dang_nhap");

-- CreateIndex
CREATE UNIQUE INDEX "NguoiDung_so_dien_thoai_key" ON "NguoiDung"("so_dien_thoai");
