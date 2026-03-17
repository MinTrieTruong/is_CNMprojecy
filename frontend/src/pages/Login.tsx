import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    try {
      const resp = await api.post("/auth/login", {
        ten_dang_nhap: username,
        mat_khau: password,
      });
      const token = resp.data.token;
      localStorage.setItem("cnm_token", token);
      localStorage.setItem("cnm_user", JSON.stringify(resp.data.user));
      window.dispatchEvent(new Event('storage'));
      navigate("/");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Đăng nhập thất bại");
    }
  };

  return (
    <div className="login">
      <div className="login__card">
        <h2>Đăng nhập</h2>
        <form onSubmit={submit}>
          <label>
            Tên đăng nhập
            <input value={username} onChange={(e) => setUsername(e.target.value)} />
          </label>
          <label>
            Mật khẩu
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button className="btn" type="submit">
            Đăng nhập
          </button>
          {error && <div className="error">{error}</div>}
        </form>
      </div>
    </div>
  );
}
