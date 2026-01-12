import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import { getDocuments } from "../api/documentApi";
import FeatureDetailCharts from "../components/FeatureDetailCharts";
import FeatureDetailTable from "../components/FeatureDetailTable";

import "../pages/Dashboard.css";

export default function FeatureDetail() {
  const { featureId } = useParams();

  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  /* =====================
     DATA FETCH
     ===================== */
  useEffect(() => {
    setLoading(true);

    getDocuments().then((data) => {
      const featureDocs = data.filter(
        (d) => d.featureId === featureId
      );
      setDocs(featureDocs);
      setLoading(false);
    });
  }, [featureId]);

  if (loading) {
    return <div className="dashboard">Yükleniyor…</div>;
  }

  if (!docs.length) {
    return (
      <div className="dashboard">
        <h1>Feature Detayı</h1>
        <p>Bu feature için veri bulunamadı.</p>
      </div>
    );
  }

  /* =====================
     HEADER METRICS
     ===================== */
  const featureName = docs[0].featureName;
  const totalDocs = docs.length;
  const totalSG = docs.reduce(
    (sum, d) => sum + (Number(d.sgCount) || 0),
    0
  );

  return (
    <div className="dashboard">
      {/* =====================
          HEADER
         ===================== */}
      <div className="feature-header">
        <h1>{featureName}</h1>
        <p>
          {totalDocs} doküman • Toplam SG: {totalSG}
        </p>
      </div>

      {/* =====================
          GRAFİKLER (2 CARD)
         ===================== */}
      <div className="charts-grid">
        <FeatureDetailCharts rows={docs} />
      </div>

      {/* =====================
          DETAY TABLO
         ===================== */}
      <FeatureDetailTable rows={docs} />
    </div>
  );
}
