import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("expiresAt");

    navigate("/login");
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "20px",
        fontFamily: "Arial",
      }}
    >
      <h1>🎉 Giriş Başarılı</h1>
      <p>Feature-SG Dashboard</p>

      <button
        onClick={handleLogout}
        style={{
          padding: "10px 20px",
          borderRadius: "8px",
          border: "none",
          background: "#dc2626",
          color: "white",
          cursor: "pointer",
          fontSize: "14px",
        }}
      >
        Çıkış Yap
      </button>
    </div>
  );
}
