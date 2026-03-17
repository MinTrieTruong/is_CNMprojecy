import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { api, fetchMenu, Mon, createHoaDon, HoaDon } from "../api";
import { getSocket } from "../utils/socket";

type BillItem = {
  ma_mon: number;
  so_luong: number;
  ghi_chu?: string;
};

export function OrderPage() {
  const { tableId } = useParams();
  const [menu, setMenu] = useState<Mon[]>([]);
  const [bill, setBill] = useState<HoaDon | null>(null);
  const [cart, setCart] = useState<BillItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = useMemo(() => {
    return cart.reduce((sum, item) => {
      const found = menu.find((m) => m.ma_mon === item.ma_mon);
      return sum + (found?.gia_ban ?? 0) * item.so_luong;
    }, 0);
  }, [cart, menu]);

  useEffect(() => {
    fetchMenu().then((res) => setMenu(res.data.data)).catch(() => setError("Không lấy được menu"));
  }, []);

  useEffect(() => {
    if (!tableId) return;

    const socket = getSocket();
    socket.emit("join_table", Number(tableId));

    const handleUpdate = (update: any) => {
      if (update.ma_ban === Number(tableId)) {
        setBill(update);
      }
    };

    socket.on("bill_update", handleUpdate);

    api.get<{ ok: boolean; data: HoaDon[] }>("/hoa-don").then((res) => {
      const existing = res.data.data.find((h) => h.ma_ban === Number(tableId) && h.trang_thai !== "Đã thanh toán");
      if (existing) setBill(existing);
    });

    return () => {
      socket.emit("leave_table", Number(tableId));
      socket.off("bill_update", handleUpdate);
    };
  }, [tableId]);

  const addToCart = (mon: Mon) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.ma_mon === mon.ma_mon);
      if (existing) {
        return prev.map((item) =>
          item.ma_mon === mon.ma_mon ? { ...item, so_luong: item.so_luong + 1 } : item
        );
      }
      return [...prev, { ma_mon: mon.ma_mon, so_luong: 1 }];
    });
  };

  const submitOrder = async () => {
    if (!tableId) return;

    setLoading(true);
    try {
      if (bill) {
        // Add items to an existing open bill
        await Promise.all(
          cart.map((item) =>
            api.post(`/hoa-don/${bill.ma_hoa_don}/chitiet`, {
              ma_mon: item.ma_mon,
              so_luong: item.so_luong,
              ghi_chu: item.ghi_chu,
            })
          )
        );
        // refresh
        const res = await api.get<{ ok: boolean; data: HoaDon }>(`/hoa-don/${bill.ma_hoa_don}`);
        setBill(res.data.data);
        setCart([]);
      } else {
        const response = await createHoaDon({
          ma_ban: Number(tableId),
          chi_tiet: cart.map((item) => ({
            ma_mon: item.ma_mon,
            so_luong: item.so_luong,
            ghi_chu: item.ghi_chu,
          })),
        });
        setBill(response.data.data);
        setCart([]);
      }
    } catch (err) {
      setError("Gửi order thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="order-page">
      <header className="order-page__header">
        <h2>Bàn {tableId}</h2>
        {bill && <div className="order-page__status">Trạng thái: {bill.trang_thai}</div>}
      </header>
      <div className="order-page__content">
        <section className="order-page__menu">
          <h3>Menu</h3>
          <div className="menu-grid">
            {menu.map((mon) => (
              <button key={mon.ma_mon} className="menu-card" onClick={() => addToCart(mon)}>
                {mon.link_anh && (
                  <img src={mon.link_anh} alt={mon.ten_mon} className="menu-card__image" />
                )}
                <div className="menu-card__title">{mon.ten_mon}</div>
                <div className="menu-card__price">{mon.gia_ban.toLocaleString()} đ</div>
              </button>
            ))}
          </div>
        </section>

        <section className="order-page__cart">
          <h3>Giỏ hàng</h3>

          {bill ? (
            <>
              <div className="cart-list">
                {(bill.chi_tiet ?? []).map((item) => (
                  <div key={item.ma_chi_tiet} className="cart-item">
                    <div className="cart-item__name">{item.mon?.ten_mon ?? "(món đã xóa)"}</div>
                    <div className="cart-item__qty">x{item.so_luong}</div>
                    <div className="cart-item__price">{(item.mon?.gia_ban ?? 0) * item.so_luong} đ</div>
                    <div className="cart-item__status">{item.trang_thai}</div>
                  </div>
                ))}
              </div>
              <div className="cart-summary">
                <div>Tổng:</div>
                <div className="cart-summary__value">{bill.tong_tien.toLocaleString()} đ</div>
              </div>
              {bill.trang_thai !== "Đã thanh toán" && (
                <button className="btn" onClick={async () => {
                  setLoading(true);
                  try {
                    await api.post(`/hoa-don/${bill.ma_hoa_don}/pay`);
                    const res = await api.get<{ ok: boolean; data: HoaDon }>(`/hoa-don/${bill.ma_hoa_don}`);
                    setBill(res.data.data);
                  } catch {
                    setError("Thanh toán thất bại");
                  } finally {
                    setLoading(false);
                  }
                }}>
                  Thanh toán
                </button>
              )}
            </>
          ) : (
            <>
              <div className="cart-list">
                {cart.length === 0 && <div className="info">Chưa chọn món</div>}
                {cart.map((item) => {
                  const found = menu.find((m) => m.ma_mon === item.ma_mon);
                  return (
                    <div key={item.ma_mon} className="cart-item">
                      <div className="cart-item__name">{found?.ten_mon}</div>
                      <div className="cart-item__qty">
                        <button className="qty-btn" onClick={() => {
                          if (item.so_luong > 1) {
                            setCart(cart.map((c) => c.ma_mon === item.ma_mon ? { ...c, so_luong: c.so_luong - 1 } : c));
                          } else {
                            setCart(cart.filter((c) => c.ma_mon !== item.ma_mon));
                          }
                        }}>-</button>
                        <span>{item.so_luong}</span>
                        <button className="qty-btn" onClick={() => {
                          setCart(cart.map((c) => c.ma_mon === item.ma_mon ? { ...c, so_luong: c.so_luong + 1 } : c));
                        }}>+</button>
                      </div>
                      <div className="cart-item__price">{(found?.gia_ban ?? 0) * item.so_luong} đ</div>
                      <button className="remove-btn" onClick={() => setCart(cart.filter((c) => c.ma_mon !== item.ma_mon))}>X</button>
                    </div>
                  );
                })}
              </div>
              <div className="cart-summary">
                <div>Tổng:</div>
                <div className="cart-summary__value">{total.toLocaleString()} đ</div>
              </div>
              <button className="btn" onClick={submitOrder} disabled={loading || cart.length === 0}>
                {loading ? "Đang gửi..." : "Gửi order"}
              </button>
            </>
          )}
        </section>
      </div>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
