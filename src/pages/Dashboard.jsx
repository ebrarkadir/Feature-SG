import { useEffect, useState } from "react";
import { getDocuments } from "../api/documentApi";

import FeatureDocumentTable from "../components/FeatureDocumentTable";
import DashboardTopCards from "../components/DashboardTopCards";

import "./Dashboard.css";

export default function Dashboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocuments().then((data) => {
      setRows(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="dashboard">Yükleniyor…</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Feature Dashboard</h1>
        <p>Doküman durum tablosu</p>
      </div>

      {/* ✅ 3 CARD YAN YANA */}
      <DashboardTopCards rows={rows} />

      {/* TABLO */}
      <FeatureDocumentTable />
    </div>
  );
}
