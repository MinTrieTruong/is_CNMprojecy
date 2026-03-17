import { useEffect, useState } from "react";
import { fetchHoaDons, HoaDon, updateChiTietStatus } from "../api";
import { getSocket } from "../utils/socket";

export function KitchenPage() {
  const [orders, setOrders] = useState<HoaDon[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchHoaDons();
      setOrders(res.data.data);
      setError(null);
    } catch (err: any) {
      setError("Không tải được đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();

    const socket = getSocket();
    const handler = (updated: any) => {
      setOrders((prev) => {
        return prev.map((o) => (o.ma_hoa_don === updated.ma_hoa_don ? updated : o));
      });
    };

    socket.on("bill_update", handler);
    return () => {
      socket.off("bill_update", handler);
    };
  }, []);

  const changeStatus = async (hoaDonId: number, chiTietId: number, nextStatus: string) => {
    try {
      await updateChiTietStatus(hoaDonId, chiTietId, { trang_thai: nextStatus });
      await load();
    } catch (err) {
      setError("Cập nhật trạng thái thất bại");
    }
  };

  return (
    <div className="kitchen">
      <h2>Danh sách order (Bếp)</h2>
      {loading && <div className="info">Đang tải...</div>}
      {error && <div className="error">{error}</div>}

      {orders.map((order) => (
        <div key={order.ma_hoa_don} className="kitchen__order">
          <div className="kitchen__orderHeader">
            <strong>HĐ #{order.ma_hoa_don}</strong> - Bàn {order.ma_ban} - <em>{order.trang_thai}</em>
          </div>
          <div className="kitchen__orderItems">
            {(order as any).chi_tiet?.map((item: any) => (
              <div key={item.ma_chi_tiet} className="kitchen__item">
                <div>
                  {item.mon?.ten_mon} x{item.so_luong} - <strong>{item.trang_thai}</strong>
                </div>
                <div className="kitchen__itemActions">
                  {item.trang_thai === "Đang chờ" && (
                    <button className="btn" onClick={() => changeStatus(order.ma_hoa_don, item.ma_chi_tiet, "Đang làm")}>
                      Bắt đầu
                    </button>
                  )}
                  {item.trang_thai === "Đang làm" && (
                    <button className="btn" onClick={() => changeStatus(order.ma_hoa_don, item.ma_chi_tiet, "Đã xong")}>
                      Hoàn thành
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
