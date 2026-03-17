import { useEffect, useState } from "react";
import {
  fetchStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  fetchAdminMenu,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  fetchAdminTables,
  createTable,
  updateTable,
  deleteTable,
  fetchRevenueReport,
  fetchPopularItemsReport,
  fetchCategoryReport,
  Ban,
  Staff,
  Mon,
} from "../api";
import { getSocket } from "../utils/socket";

export function AdminPage() {
  const ROLES = ["Quản lý", "Thu ngân", "Pha chế", "Phục vụ"];

  // Staff management
  const [staff, setStaff] = useState<Staff[]>([]);
  const [staffForm, setStaffForm] = useState({
    ten_dang_nhap: "",
    mat_khau: "",
    vai_tro: "Phục vụ",
    so_dien_thoai: "",
  });
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

  // Menu management
  const [menu, setMenu] = useState<Mon[]>([]);
  const [menuForm, setMenuForm] = useState({
    ten_mon: "",
    ma_danh_muc: 1,
    gia_ban: 0,
    dang_ban: true,
    link_anh: "",
  });
  const [editingMenu, setEditingMenu] = useState<Mon | null>(null);

  // Table management
  const [tables, setTables] = useState<Ban[]>([]);
  const [tableForm, setTableForm] = useState({
    ten_ban: "",
    link_ma_qr: "",
  });
  // Reports state
  const [revenueReport, setRevenueReport] = useState<{ totalRevenue: number; totalOrders: number } | null>(null);
  const [popularItems, setPopularItems] = useState<Array<Mon & { totalSold: number }>>([]);
  const [categoryReport, setCategoryReport] = useState<Array<{ category: string; totalSold: number; totalRevenue: number }>>([]);

  // UI State
  const [tab, setTab] = useState<"staff" | "menu" | "tables" | "reports">("staff");
  const [editingTable, setEditingTable] = useState<Ban | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (tab === "reports") {
      loadReports();
    }
  }, [tab]);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [staffRes, menuRes, tablesRes] = await Promise.all([
        fetchStaff(),
        fetchAdminMenu(),
        fetchAdminTables(),
      ]);
      setStaff(staffRes.data.data);
      setMenu(menuRes.data.data);
      setTables(tablesRes.data.data);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || "Lỗi tải dữ liệu";
      setError(errorMsg);
      console.error("Failed to load data", err);
    } finally {
      setLoading(false);
    }
  }

  async function loadReports() {
    try {
      const [revenueRes, popularRes, categoryRes] = await Promise.all([
        fetchRevenueReport(),
        fetchPopularItemsReport(5),
        fetchCategoryReport(),
      ]);
      setRevenueReport(revenueRes.data.data);
      setPopularItems(popularRes.data.data);
      setCategoryReport(categoryRes.data.data);
    } catch (err) {
      console.error("Failed to load reports", err);
    }
  }

  // ===== STAFF HANDLERS =====
  async function handleAddStaff() {
    if (!staffForm.ten_dang_nhap || !staffForm.mat_khau) return;
    try {
      const res = await createStaff(staffForm);
      setStaff([...staff, res.data.data]);
      setStaffForm({
        ten_dang_nhap: "",
        mat_khau: "",
        vai_tro: "Phục vụ",
        so_dien_thoai: "",
      });
    } catch (err) {
      alert("Thêm nhân viên thất bại");
    }
  }

  async function handleUpdateStaff() {
    if (!editingStaff) return;
    try {
      const res = await updateStaff(editingStaff.ma_nguoi_dung, {
        ten_dang_nhap: editingStaff.ten_dang_nhap,
        vai_tro: editingStaff.vai_tro,
        so_dien_thoai: editingStaff.so_dien_thoai,
      });
      setStaff(staff.map((s) => (s.ma_nguoi_dung === editingStaff.ma_nguoi_dung ? res.data.data : s)));
      setEditingStaff(null);
    } catch (err) {
      alert("Cập nhật nhân viên thất bại");
    }
  }

  async function handleDeleteStaff(id: number) {
    if (!confirm("Bạn chắc chắn muốn xóa nhân viên này?")) return;
    try {
      await deleteStaff(id);
      setStaff(staff.filter((s) => s.ma_nguoi_dung !== id));
    } catch (err) {
      alert("Xóa nhân viên thất bại");
    }
  }

  // ===== TABLE HANDLERS =====
  async function handleAddTable() {
    if (!tableForm.ten_ban) return;
    try {
      const res = await createTable(tableForm);
      setTables([...tables, res.data.data]);
      setTableForm({ ten_ban: "", link_ma_qr: "" });
    } catch (err) {
      alert("Thêm bàn thất bại");
    }
  }

  async function handleUpdateTable() {
    if (!editingTable) return;
    try {
      const res = await updateTable(editingTable.ma_ban, {
        ten_ban: editingTable.ten_ban,
        link_ma_qr: editingTable.link_ma_qr || undefined,
      });
      setTables(tables.map((t) => (t.ma_ban === editingTable.ma_ban ? res.data.data : t)));
      setEditingTable(null);
    } catch (err) {
      alert("Cập nhật bàn thất bại");
    }
  }

  async function handleDeleteTable(id: number) {
    if (!confirm("Bạn chắc chắn muốn xóa bàn này?")) return;
    try {
      await deleteTable(id);
      setTables(tables.filter((t) => t.ma_ban !== id));
    } catch (err) {
      alert("Xóa bàn thất bại");
    }
  }
  async function handleAddMenu() {
    if (!menuForm.ten_mon || !menuForm.gia_ban) return;
    try {
      const res = await createMenuItem(menuForm);
      setMenu([...menu, res.data.data]);
      setMenuForm({
        ten_mon: "",
        ma_danh_muc: 1,
        gia_ban: 0,
        dang_ban: true,
        link_anh: "",
      });
    } catch (err) {
      alert("Thêm món thất bại");
    }
  }

  async function handleUpdateMenu() {
    if (!editingMenu) return;
    try {
      const res = await updateMenuItem(editingMenu.ma_mon, {
        ten_mon: editingMenu.ten_mon,
        ma_danh_muc: editingMenu.ma_danh_muc,
        gia_ban: editingMenu.gia_ban,
        dang_ban: editingMenu.dang_ban,
      });
      setMenu(menu.map((m) => (m.ma_mon === editingMenu.ma_mon ? res.data.data : m)));
      setEditingMenu(null);
    } catch (err) {
      alert("Cập nhật món thất bại");
    }
  }

  async function handleDeleteMenu(id: number) {
    if (!confirm("Bạn chắc chắn muốn xóa món này?")) return;
    try {
      await deleteMenuItem(id);
      setMenu(menu.filter((m) => m.ma_mon !== id));
    } catch (err) {
      alert("Xóa món thất bại");
    }
  }

  return (
    <div className="admin-page">
      <h2>Quản lý hệ thống</h2>

      <div className="admin-tabs">
        <button
          className={`tab-btn ${tab === "staff" ? "active" : ""}`}
          onClick={() => setTab("staff")}
        >
          Nhân viên
        </button>
        <button
          className={`tab-btn ${tab === "menu" ? "active" : ""}`}
          onClick={() => setTab("menu")}
        >
          Thực đơn
        </button>
        <button
          className={`tab-btn ${tab === "tables" ? "active" : ""}`}
          onClick={() => setTab("tables")}
        >
          Bàn
        </button>
        <button
          className={`tab-btn ${tab === "reports" ? "active" : ""}`}
          onClick={() => setTab("reports")}
        >
          Báo cáo
        </button>
      </div>

      {/* STAFF TAB */}
      {tab === "staff" && (
        <div className="admin-section">
          <h3>Quản lý nhân viên</h3>

          {editingStaff ? (
            <div className="admin-form">
              <h4>Cập nhật nhân viên</h4>
              <input
                type="text"
                placeholder="Tên đăng nhập"
                value={editingStaff.ten_dang_nhap}
                onChange={(e) =>
                  setEditingStaff({ ...editingStaff, ten_dang_nhap: e.target.value })
                }
              />
              <select
                value={editingStaff.vai_tro}
                onChange={(e) => setEditingStaff({ ...editingStaff, vai_tro: e.target.value })}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Số điện thoại"
                value={editingStaff.so_dien_thoai || ""}
                onChange={(e) =>
                  setEditingStaff({ ...editingStaff, so_dien_thoai: e.target.value })
                }
              />
              <div className="form-buttons">
                <button className="btn btn-primary" onClick={handleUpdateStaff}>
                  Cập nhật
                </button>
                <button className="btn btn-secondary" onClick={() => setEditingStaff(null)}>
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <div className="admin-form">
              <h4>Thêm nhân viên mới</h4>
              <input
                type="text"
                placeholder="Tên đăng nhập"
                value={staffForm.ten_dang_nhap}
                onChange={(e) => setStaffForm({ ...staffForm, ten_dang_nhap: e.target.value })}
              />
              <input
                type="password"
                placeholder="Mật khẩu"
                value={staffForm.mat_khau}
                onChange={(e) => setStaffForm({ ...staffForm, mat_khau: e.target.value })}
              />
              <select
                value={staffForm.vai_tro}
                onChange={(e) => setStaffForm({ ...staffForm, vai_tro: e.target.value })}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Số điện thoại"
                value={staffForm.so_dien_thoai}
                onChange={(e) => setStaffForm({ ...staffForm, so_dien_thoai: e.target.value })}
              />
              <button className="btn btn-primary" onClick={handleAddStaff}>
                Thêm
              </button>
            </div>
          )}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Tên đăng nhập</th>
                <th>Vai trò</th>
                <th>Số điện thoại</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.ma_nguoi_dung}>
                  <td>{s.ten_dang_nhap}</td>
                  <td>{s.vai_tro}</td>
                  <td>{s.so_dien_thoai || "-"}</td>
                  <td>
                    <button
                      className="btn btn-small"
                      onClick={() => setEditingStaff(s)}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn btn-small btn-danger"
                      onClick={() => handleDeleteStaff(s.ma_nguoi_dung)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MENU TAB */}
      {tab === "menu" && (
        <div className="admin-section">
          <h3>Quản lý thực đơn</h3>

          {editingMenu ? (
            <div className="admin-form">
              <h4>Cập nhật món</h4>
              <input
                type="text"
                placeholder="Tên món"
                value={editingMenu.ten_mon}
                onChange={(e) => setEditingMenu({ ...editingMenu, ten_mon: e.target.value })}
              />
              <input
                type="number"
                placeholder="Giá bán"
                value={editingMenu.gia_ban}
                onChange={(e) =>
                  setEditingMenu({ ...editingMenu, gia_ban: parseFloat(e.target.value) })
                }
              />
              <input
                type="text"
                placeholder="Link ảnh"
                value={editingMenu.link_anh || ""}
                onChange={(e) => setEditingMenu({ ...editingMenu, link_anh: e.target.value })}
              />
              <label>
                <input
                  type="checkbox"
                  checked={editingMenu.dang_ban}
                  onChange={(e) => setEditingMenu({ ...editingMenu, dang_ban: e.target.checked })}
                />
                Đang bán
              </label>
              <div className="form-buttons">
                <button className="btn btn-primary" onClick={handleUpdateMenu}>
                  Cập nhật
                </button>
                <button className="btn btn-secondary" onClick={() => setEditingMenu(null)}>
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <div className="admin-form">
              <h4>Thêm món mới</h4>
              <input
                type="text"
                placeholder="Tên món"
                value={menuForm.ten_mon}
                onChange={(e) => setMenuForm({ ...menuForm, ten_mon: e.target.value })}
              />
              <select
                value={menuForm.ma_danh_muc}
                onChange={(e) =>
                  setMenuForm({ ...menuForm, ma_danh_muc: parseInt(e.target.value) })
                }
              >
                <option value={1}>Cà phê</option>
                <option value={2}>Trà sữa</option>
                <option value={3}>Bánh</option>
              </select>
              <input
                type="number"
                placeholder="Giá bán"
                value={menuForm.gia_ban}
                onChange={(e) => setMenuForm({ ...menuForm, gia_ban: parseFloat(e.target.value) })}
              />
              <input
                type="text"
                placeholder="Link ảnh (tùy chọn)"
                value={menuForm.link_anh}
                onChange={(e) => setMenuForm({ ...menuForm, link_anh: e.target.value })}
              />
              <button className="btn btn-primary" onClick={handleAddMenu}>
                Thêm
              </button>
            </div>
          )}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Hình ảnh</th>
                <th>Tên món</th>
                <th>Danh mục</th>
                <th>Giá bán</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {menu.map((m) => (
                <tr key={m.ma_mon}>
                  <td>
                    {m.link_anh ? (
                      <img src={m.link_anh} alt={m.ten_mon} style={{ width: 50, height: 50, objectFit: 'cover' }} />
                    ) : (
                      <span>Không có</span>
                    )}
                  </td>
                  <td>{m.ten_mon}</td>
                  <td>{m.ma_danh_muc}</td>
                  <td>{m.gia_ban.toLocaleString()}đ</td>
                  <td>{m.dang_ban ? "Đang bán" : "Ngừng bán"}</td>
                  <td>
                    <button
                      className="btn btn-small"
                      onClick={() => setEditingMenu(m)}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn btn-small btn-danger"
                      onClick={() => handleDeleteMenu(m.ma_mon)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TABLES TAB */}
      {tab === "tables" && (
        <div className="admin-section">
          <h3>Quản lý bàn</h3>

          {editingTable ? (
            <div className="admin-form">
              <h4>Cập nhật bàn</h4>
              <input
                type="text"
                placeholder="Tên bàn"
                value={editingTable.ten_ban}
                onChange={(e) =>
                  setEditingTable({ ...editingTable, ten_ban: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Link QR (tùy chọn)"
                value={editingTable.link_ma_qr || ""}
                onChange={(e) =>
                  setEditingTable({ ...editingTable, link_ma_qr: e.target.value })
                }
              />
              <div className="form-buttons">
                <button className="btn btn-primary" onClick={handleUpdateTable}>
                  Cập nhật
                </button>
                <button className="btn btn-secondary" onClick={() => setEditingTable(null)}>
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <div className="admin-form">
              <h4>Thêm bàn mới</h4>
              <input
                type="text"
                placeholder="Tên bàn"
                value={tableForm.ten_ban}
                onChange={(e) => setTableForm({ ...tableForm, ten_ban: e.target.value })}
              />
              <input
                type="text"
                placeholder="Link QR (tùy chọn)"
                value={tableForm.link_ma_qr}
                onChange={(e) => setTableForm({ ...tableForm, link_ma_qr: e.target.value })}
              />
              <button className="btn btn-primary" onClick={handleAddTable}>
                Thêm
              </button>
            </div>
          )}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Tên bàn</th>
                <th>Link QR</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {tables.map((t) => (
                <tr key={t.ma_ban}>
                  <td>{t.ten_ban}</td>
                  <td>
                    {t.link_ma_qr ? (
                      <a href={t.link_ma_qr} target="_blank" rel="noopener noreferrer">
                        Xem QR
                      </a>
                    ) : (
                      "Không có"
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-small"
                      onClick={() => setEditingTable(t)}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn btn-small btn-danger"
                      onClick={() => handleDeleteTable(t.ma_ban)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* REPORTS TAB */}
      {tab === "reports" && (
        <div className="admin-section">
          <h3>Báo cáo</h3>

          <div className="reports-grid">
            {/* Tổng quan doanh thu */}
            <div className="report-card">
              <h4>Tổng quan doanh thu</h4>
              {revenueReport ? (
                <div className="report-stats">
                  <div className="stat">
                    <span className="stat-label">Tổng doanh thu:</span>
                    <span className="stat-value">{revenueReport.totalRevenue.toLocaleString()}đ</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Tổng đơn hàng:</span>
                    <span className="stat-value">{revenueReport.totalOrders}</span>
                  </div>
                </div>
              ) : (
                <p>Đang tải...</p>
              )}
            </div>

            {/* Món bán chạy */}
            <div className="report-card">
              <h4>Món bán chạy (Top 5)</h4>
              {popularItems.length > 0 ? (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Món</th>
                      <th>Số lượng bán</th>
                    </tr>
                  </thead>
                  <tbody>
                    {popularItems.map((item) => (
                      <tr key={item.ma_mon}>
                        <td>{item.ten_mon}</td>
                        <td>{item.totalSold}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>Đang tải...</p>
              )}
            </div>

            {/* Báo cáo theo danh mục */}
            <div className="report-card">
              <h4>Doanh thu theo danh mục</h4>
              {categoryReport.length > 0 ? (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Danh mục</th>
                      <th>Số lượng bán</th>
                      <th>Doanh thu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryReport.map((cat) => (
                      <tr key={cat.category}>
                        <td>{cat.category}</td>
                        <td>{cat.totalSold}</td>
                        <td>{cat.totalRevenue.toLocaleString()}đ</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>Đang tải...</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
