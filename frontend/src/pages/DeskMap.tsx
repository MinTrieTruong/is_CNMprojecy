import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchBans, Ban } from "../api";

export function DeskMap() {
  const navigate = useNavigate();
  const [bans, setBans] = useState<Ban[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchBans()
      .then((res) => setBans(res.data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="desk-map">
      <h2>Sơ đồ bàn</h2>
      {loading && <div className="info">Đang tải...</div>}
      {error && <div className="error">{error}</div>}
      <div className="desk-map__grid">
        {bans.map((ban) => (
          <button
            key={ban.ma_ban}
            className={`desk-map__desk desk-map__desk--${ban.trang_thai.replace(/\s+/g, "-").toLowerCase()}`}
            onClick={() => navigate(`/order/${ban.ma_ban}`)}
          >
            <strong>{ban.ten_ban}</strong>
            <div className="desk-map__status">{ban.trang_thai}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
