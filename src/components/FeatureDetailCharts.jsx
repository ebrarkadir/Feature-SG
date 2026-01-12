import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import "./FeatureDetailCharts.css";

export default function FeatureDetailCharts({ rows }) {
  /* =====================
     SG LINE CHART DATA
     ===================== */

  const sgData = rows
    .filter(r => r.sharingDate)
    .map(r => ({
      date: new Date(r.sharingDate),
      dateLabel: new Date(r.sharingDate).toLocaleDateString("tr-TR"),
      sg: Number(r.sgCount) || 0
    }))
    .sort((a, b) => a.date - b.date);

  /* =====================
     FEATURE PATH TIMELINE
     ===================== */

  const pathChanges = [];
  let lastPath = null;

  rows
    .filter(r => r.sharingDate)
    .sort(
      (a, b) =>
        new Date(a.sharingDate) - new Date(b.sharingDate)
    )
    .forEach(r => {
      if (r.featurePath && r.featurePath !== lastPath) {
        pathChanges.push({
          date: new Date(r.sharingDate).toLocaleDateString("tr-TR"),
          path: r.featurePath
        });
        lastPath = r.featurePath;
      }
    });

  const COLORS = [
    "#38bdf8",
    "#22c55e",
    "#f97316",
    "#a855f7",
    "#ef4444",
    "#eab308"
  ];

  return (
    <>
      {/* =====================
          SG LINE CHART CARD
         ===================== */}
      <div className="chart-card">
        <div className="chart-title">
          SG Değişimi (Sharing Date)
        </div>

        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={sgData}>
            <XAxis dataKey="dateLabel" />
            <YAxis />
            <Tooltip
              formatter={(value) => [`${value} SG`, "SG"]}
            />
            <Line
              type="monotone"
              dataKey="sg"
              stroke="#38bdf8"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* =====================
          PATH TIMELINE CARD
         ===================== */}
      <div className="chart-card">
        <div className="chart-title">
          Feature Path Değişim Zaman Çizelgesi
        </div>

        <div className="path-timeline">
          {pathChanges.map((p, i) => (
            <div
              key={i}
              className="path-item"
              style={{
                borderLeftColor:
                  COLORS[i % COLORS.length]
              }}
            >
              <div className="path-date">
                {p.date}
              </div>
              <div className="path-value">
                {p.path}
              </div>
            </div>
          ))}

          {!pathChanges.length && (
            <div className="path-empty">
              Feature path değişimi yok
            </div>
          )}
        </div>
      </div>
    </>
  );
}
