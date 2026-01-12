import { useNavigate } from "react-router-dom";
import DashboardPivotTable from "./DashboardPivotTable";
import "./DashboardTopCards.css";

/* =====================================================
   DASHBOARD TOP CARDS
===================================================== */

export default function DashboardTopCards({ rows }) {
  return (
    <div className="dashboard-topgrid">
      {/* 1️⃣ SG CARD */}
      <div className="topcard">
        <FeatureMetricsCardSG rows={rows} />
      </div>

      {/* 2️⃣ PATH CARD */}
      <div className="topcard">
        <FeatureMetricsCardPath rows={rows} />
      </div>

      {/* 3️⃣ PIVOT CARD */}
      <div className="topcard">
        <DashboardPivotTable data={rows} />
      </div>
    </div>
  );
}

/* =====================================================
   SG CARD
===================================================== */

function FeatureMetricsCardSG({ rows }) {
  const navigate = useNavigate();
  const sgList = getSGChangedFeatures(rows);

  return (
    <div className="metric-card">
      <div className="metric-title">
        En Fazla SG Değişen Feature
      </div>

      <div className="metric-scroll">
        <ul className="metric-list">
          {sgList.map((item, index) => (
            <li key={item.featureId} className="metric-row">
              <span className="rank">{index + 1}</span>

              <button
                className="metric-link"
                onClick={() =>
                  navigate(`/features/${item.featureId}`)
                }
              >
                {item.featureName}
              </button>

              <span className={`value ${item.direction}`}>
                {item.diff > 0 ? "+" : ""}
                {item.diff} SG
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* =====================================================
   PATH CARD
===================================================== */

function FeatureMetricsCardPath({ rows }) {
  const navigate = useNavigate();
  const pathList = getPathChangedFeatures(rows);

  return (
    <div className="metric-card">
      <div className="metric-title">
        En Fazla Feature Path Değişen Feature
      </div>

      <div className="metric-scroll">
        <ul className="metric-list">
          {pathList.map((item, index) => (
            <li key={item.featureId} className="metric-row">
              <span className="rank">{index + 1}</span>

              <button
                className="metric-link"
                onClick={() =>
                  navigate(`/features/${item.featureId}`)
                }
              >
                {item.featureName}
              </button>

              <span className="value neutral">
                {item.count} path
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* =====================================================
   SG HESAPLAMA
===================================================== */

function getSGChangedFeatures(rows) {
  const map = {};

  rows.forEach((r) => {
    if (!r.featureId || !r.revisionDate) return;

    if (!map[r.featureId]) {
      map[r.featureId] = {
        featureId: r.featureId,
        featureName: r.featureName,
        items: [],
      };
    }

    map[r.featureId].items.push({
      date: new Date(r.revisionDate),
      sg: Number(r.sgCount) || 0,
    });
  });

  return Object.values(map)
    .map((f) => {
      if (f.items.length < 2) return null;

      f.items.sort((a, b) => a.date - b.date);

      const first = f.items[0].sg;
      const last = f.items[f.items.length - 1].sg;
      const diff = last - first;

      return {
        featureId: f.featureId,
        featureName: f.featureName,
        diff,
        direction:
          diff > 0 ? "up" : diff < 0 ? "down" : "same",
      };
    })
    .filter(Boolean)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
}

/* =====================================================
   🔥 PATH NORMALIZE (KRİTİK)
===================================================== */

function normalizePath(path) {
  if (!path) return [];

  return path
    .split(">")
    .map(p =>
      p
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim()
    );
}


/* =====================================================
   🔥 DOĞRU PATH DEĞİŞİM HESABI
===================================================== */

function getPathChangedFeatures(rows) {
  const map = {};

  rows.forEach((r) => {
    if (!r.featureId || !r.revisionDate) return;

    if (!map[r.featureId]) {
      map[r.featureId] = {
        featureId: r.featureId,
        featureName: r.featureName,
        history: [],
      };
    }

    map[r.featureId].history.push({
      date: new Date(r.revisionDate),
      normPath: normalizePath(r.featurePath),
    });
  });

  return Object.values(map)
    .map((f) => {
      if (f.history.length < 2) return null;

      f.history.sort((a, b) => a.date - b.date);

      let changes = 0;

      for (let i = 1; i < f.history.length; i++) {
        const prev = f.history[i - 1].normPath;
        const curr = f.history[i].normPath;

        // 🔥 segment bazlı tam karşılaştırma
        if (
          prev.length !== curr.length ||
          prev.some((seg, idx) => seg !== curr[idx])
        ) {
          changes++;
        }
      }

      return {
        featureId: f.featureId,
        featureName: f.featureName,
        count: changes,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.count - a.count);
}
