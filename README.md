# CNM Coffee

This repo contains a starter full-stack coffee shop management system:

- **Backend** (Node.js + Express + Prisma + SQLite)
- **Frontend** (React + Vite)

## 🚀 Quick start

### 1) Backend

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

Server will start at: `http://localhost:4000`

### 2) Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will start at: `http://localhost:5173`

---

## 🔧 API notes

- `GET /api/ban` — list bàn
- `POST /api/hoa-don` — tạo bill mới
- `GET /api/hoa-don` — list bill
- `GET /api/menu/mon` — list món
- `POST /api/auth/register` — tạo user (trả về JWT)
- `POST /api/auth/login` — login (trả về JWT)

---

## ✅ Features included

- Authentication using JWT (login / register)
- Realtime updates via Socket.io (bếp / bàn tự động cập nhật)
- Basic order flow: tạo bill, thêm món, thanh toán, trạng thái món
- Frontend UI: sơ đồ bàn, order, bếp

## 🔮 Next improvements (suggested)

- Tách bill / gộp bill (split/merge)
- Quản lý kho + tự trừ nguyên liệu theo công thức
- Quản lý sổ quỹ (thu/chi)
- Báo cáo doanh thu, tồn kho, điểm khách hàng
