import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate, Link } from "react-router-dom";
import { DeskMap } from "./pages/DeskMap";
import { OrderPage } from "./pages/OrderPage";
import { KitchenPage } from "./pages/Kitchen";
import { LoginPage } from "./pages/Login";
import { AdminPage } from "./pages/Admin";
import { getCurrentUser, logout } from "./api";

export default function App() {
  const [user, setUser] = useState(() => getCurrentUser());
  const navigate = useNavigate();

  useEffect(() => {
    const handleStorageChange = () => {
      setUser(getCurrentUser());
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleLogout = () => {
    logout();
    setUser(null);
    navigate("/");
  };

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-left">
          <h1>☕ CNM Coffee</h1>
        </div>
        {user && (
          <div className="app__header-right">
            <nav className="app__nav">
              <Link to="/" className="nav-link">
                🏠 Sơ đồ bàn
              </Link>
              <Link to="/kitchen" className="nav-link">
                👨‍🍳 Bếp
              </Link>
              {user.vai_tro === "Quản lý" && (
                <Link to="/admin" className="nav-link">
                  ⚙️ Quản lý
                </Link>
              )}
            </nav>
            <div className="app__user-info">
              <span className="user-name">{user.ten_dang_nhap}</span>
              <span className="user-role">{user.vai_tro}</span>
              <button className="btn btn-logout" onClick={handleLogout}>
                Đăng xuất
              </button>
            </div>
          </div>
        )}
      </header>
      <main className="app__main">
        <Routes>
          <Route path="/" element={user ? <DeskMap /> : <LoginPage />} />
          <Route path="/order/:tableId" element={user ? <OrderPage /> : <Navigate to="/" replace />} />
          <Route path="/kitchen" element={user ? <KitchenPage /> : <Navigate to="/" replace />} />
          <Route path="/admin" element={user?.vai_tro === "Quản lý" ? <AdminPage /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="app__footer">
        <p>&copy; 2026 CNM Coffee Management System. All rights reserved.</p>
      </footer>
    </div>
  );
}
