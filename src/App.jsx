import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import FeatureDetail from "./pages/FeatureDetail";

function App() {
  return (
    <Routes>
      {/* Default */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Dashboard */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/features/:featureId" element={<FeatureDetail />} />

      {/* 404 */}
      <Route path="*" element={<div>Sayfa bulunamadı</div>} />
    </Routes>
  );
}

export default App;
