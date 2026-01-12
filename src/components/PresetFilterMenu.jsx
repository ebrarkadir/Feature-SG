import { useEffect, useMemo, useState } from "react";
import "./PresetFilterMenu.css";

/* =====================
   SABİTLER
===================== */

const PRESETS = [
  { key: "SG", label: "Belirli bir dönemde en fazla SG değişen feature" },
  {
    key: "PATH",
    label: "Belirli bir dönemde en fazla Feature Path değişen feature",
  },
];

const RANGES = [
  { key: "1m", label: "Son 1 Ay" },
  { key: "3m", label: "Son 3 Ay" },
  { key: "6m", label: "Son 6 Ay" },
  { key: "1y", label: "Son 1 Yıl" }, // ✅ EKLENDİ
  { key: "custom", label: "Özel Tarih" },
];

/* =====================
   DATE HELPERS (🔥 KRİTİK)
===================== */

// yyyy-mm-dd (date input için)
const toInputDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

// dd.MM.yyyy -> Date
function parseTRDateString(s) {
  // "10.10.2024" gibi
  const m = String(s).trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  const d = new Date(yyyy, mm - 1, dd);
  return Number.isNaN(d.getTime()) ? null : d;
}

// ISO / Date / TR string her şeyi toparla
function parseAnyDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;

  // backend ISO "2024-10-10T00:00:00"
  const isoTry = new Date(value);
  if (!Number.isNaN(isoTry.getTime())) return isoTry;

  // TR dd.MM.yyyy
  const trTry = parseTRDateString(value);
  if (trTry) return trTry;

  return null;
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function getDateWindow(range, startDate, endDate) {
  const today = endOfDay(new Date());

  if (range === "custom") {
    const s = startDate ? startOfDay(new Date(startDate)) : null;
    const e = endDate ? endOfDay(new Date(endDate)) : null;
    if (!s || !e || Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
      return { start: null, end: null };
    }
    return { start: s, end: e };
  }

  const start = startOfDay(new Date(today));

  if (range === "1m") start.setMonth(start.getMonth() - 1);
  if (range === "3m") start.setMonth(start.getMonth() - 3);
  if (range === "6m") start.setMonth(start.getMonth() - 6);
  if (range === "1y") start.setFullYear(start.getFullYear() - 1); // ✅ DOĞRU

  return { start, end: today };
}

function inRange(dateValue, start, end) {
  if (!start || !end) return false;

  const d = parseAnyDate(dateValue);
  if (!d) return false;

  return d >= start && d <= end;
}

function formatTR(d) {
  if (!d) return "-";
  try {
    return d.toLocaleDateString("tr-TR");
  } catch {
    return "-";
  }
}

/* =====================
   PATH HELPERS
===================== */

function normalizePath(p) {
  return (p || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/>/g, "/")
    .trim();
}

/* =====================
   HESAPLAMALAR
   Not: tarih için önce revisionDate yoksa sharingDate kullanıyoruz
===================== */

function pickRowDate(r) {
  // bazı kayıtlar revisionDate boş olabilir, o zaman sharingDate’e düş
  return r?.revisionDate || r?.sharingDate || null;
}

function calcSG(rows, start, end) {
  const map = {};

  rows.forEach((r) => {
    if (!r.featureId) return;

    const rowDate = pickRowDate(r);
    if (!rowDate) return;
    if (!inRange(rowDate, start, end)) return;

    if (!map[r.featureId]) {
      map[r.featureId] = {
        featureId: r.featureId,
        featureName: r.featureName || "(isimsiz)",
        history: [],
      };
    }

    map[r.featureId].history.push({
      date: parseAnyDate(rowDate),
      sg: Number(r.sgCount) || 0,
    });
  });

  return Object.values(map)
    .map((f) => {
      // tarih parse patladıysa history içine null girer → temizle
      f.history = f.history.filter((x) => x.date && !Number.isNaN(x.date.getTime()));
      if (f.history.length < 2) return null;

      f.history.sort((a, b) => a.date - b.date);
      const first = f.history[0];
      const last = f.history[f.history.length - 1];

      const diff = last.sg - first.sg;

      return {
        featureId: f.featureId,
        featureName: f.featureName,
        diff,
        first,
        last,
        reason: `${formatTR(first.date)} (${first.sg}) → ${formatTR(last.date)} (${last.sg})`,
      };
    })
    .filter(Boolean)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
}

function calcPath(rows, start, end) {
  const map = {};

  rows.forEach((r) => {
    if (!r.featureId) return;

    const rowDate = pickRowDate(r);
    if (!rowDate) return;
    if (!inRange(rowDate, start, end)) return;

    if (!map[r.featureId]) {
      map[r.featureId] = {
        featureId: r.featureId,
        featureName: r.featureName || "(isimsiz)",
        history: [],
      };
    }

    map[r.featureId].history.push({
      date: parseAnyDate(rowDate),
      rawPath: r.featurePath || "",
      normPath: normalizePath(r.featurePath),
    });
  });

  return Object.values(map)
    .map((f) => {
      f.history = f.history.filter((x) => x.date && !Number.isNaN(x.date.getTime()));
      if (f.history.length < 2) return null;

      f.history.sort((a, b) => a.date - b.date);

      const changes = [];
      for (let i = 1; i < f.history.length; i++) {
        const prev = f.history[i - 1];
        const curr = f.history[i];

        if (prev.normPath !== curr.normPath) {
          changes.push({
            fromDate: prev.date,
            toDate: curr.date,
            fromPath: prev.rawPath || "-",
            toPath: curr.rawPath || "-",
          });
        }
      }

      if (!changes.length) return null;

      // “neden burada?” için kısa özet
      const firstChange = changes[0];
      const lastChange = changes[changes.length - 1];

      return {
        featureId: f.featureId,
        featureName: f.featureName,
        count: changes.length,
        changes,
        reason: `${formatTR(firstChange.fromDate)} → ${formatTR(lastChange.toDate)} arası ${changes.length} değişim`,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.count - a.count);
}

/* =====================
   COMPONENT
===================== */

export default function PresetFilterMenu({ rows = [], onClose }) {
  const [step, setStep] = useState(1);
  const [preset, setPreset] = useState(null);

  const [range, setRange] = useState("6m");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // apply edildiği an “kilitlenecek” pencere
  const [appliedWindow, setAppliedWindow] = useState({ start: null, end: null });

  useEffect(() => {
    const today = new Date();
    setEndDate(toInputDate(today));

    const d = new Date(today);
    d.setMonth(d.getMonth() - 6); // default 6m
    setStartDate(toInputDate(d));
  }, []);

  const window = useMemo(() => {
    return getDateWindow(range, startDate, endDate);
  }, [range, startDate, endDate]);

  const canApply = useMemo(() => {
    if (!preset) return false;
    if (range === "custom") return Boolean(window.start && window.end);
    return Boolean(window.start && window.end);
  }, [preset, range, window]);

  const results = useMemo(() => {
    if (step !== 3) return [];

    const w = appliedWindow;
    if (!w.start || !w.end) return [];

    return preset === "SG"
      ? calcSG(rows, w.start, w.end)
      : calcPath(rows, w.start, w.end);
  }, [step, preset, rows, appliedWindow]);

  const apply = () => {
    if (!canApply) return;
    setAppliedWindow(window);
    setStep(3);
  };

  const back = () => {
    if (step === 3) setStep(2);
    else if (step === 2) {
      setStep(1);
      setPreset(null);
    }
  };

  return (
    <div className="preset-overlay" onMouseDown={onClose}>
      <div className="preset-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="preset-header">
          <div className="preset-title">
            <h3>Ön Tanımlı Filtreleme</h3>
            <div className="preset-sub">
              {step === 1 && "Bir seçenek seç"}
              {step === 2 && "Tarih aralığını belirle"}
              {step === 3 && "Sonuçlar"}
            </div>
          </div>

          <button className="preset-x" onClick={onClose} aria-label="Kapat">
            ✕
          </button>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="preset-body">
            <div className="preset-grid">
              {PRESETS.map((p) => (
                <button
                  key={p.key}
                  className="preset-option"
                  onClick={() => {
                    setPreset(p.key);
                    setStep(2);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="preset-actions">
              <button className="preset-secondary" onClick={onClose}>
                Kapat
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="preset-body">
            <div className="preset-form">
              <div className="preset-row">
                <label className="preset-label">Seçim</label>
                <div className="preset-pill">
                  {preset === "SG" ? "SG" : "FEATURE PATH"}
                </div>
              </div>

              <div className="preset-row">
                <label className="preset-label">Aralık</label>
                <select
                  className="preset-select"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                >
                  {RANGES.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {range === "custom" && (
                <div className="preset-row preset-row-2">
                  <div className="preset-col">
                    <label className="preset-label">Başlangıç</label>
                    <input
                      className="preset-input"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="preset-col">
                    <label className="preset-label">Bitiş</label>
                    <input
                      className="preset-input"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="preset-hint">
                Aralık:{" "}
                <b>
                  {window.start ? formatTR(window.start) : "-"} →{" "}
                  {window.end ? formatTR(window.end) : "-"}
                </b>
              </div>
            </div>

            <div className="preset-actions">
              <button className="preset-secondary" onClick={back}>
                Geri
              </button>

              <button
                className="preset-primary"
                disabled={!canApply}
                onClick={apply}
              >
                Uygula
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="preset-body">
            <div className="preset-summary">
              <div className="preset-summary-line">
                <span className="muted">Seçim:</span>{" "}
                <b>{preset === "SG" ? "SG değişimi" : "Path değişimi"}</b>
              </div>
              <div className="preset-summary-line">
                <span className="muted">Aralık:</span>{" "}
                <b>
                  {appliedWindow.start ? formatTR(appliedWindow.start) : "-"} →{" "}
                  {appliedWindow.end ? formatTR(appliedWindow.end) : "-"}
                </b>
              </div>
              <div className="preset-summary-line">
                <span className="muted">Toplam kayıt:</span> <b>{rows.length}</b>
                <span className="dot">•</span>
                <span className="muted">Sonuç:</span> <b>{results.length}</b>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="preset-empty">
                Bu aralıkta hesaplanacak veri yok.
              </div>
            ) : (
              <div className="preset-results">
                <div className="preset-results-head">
                  <span>#</span>
                  <span>Feature</span>
                  <span>Detay</span>
                </div>

                <div className="preset-results-scroll">
                  {results.map((r, i) => (
                    <div key={r.featureId} className="preset-result-row">
                      <div className="preset-rank">{i + 1}</div>

                      <div className="preset-name">
                        <div className="preset-name-title">{r.featureName}</div>
                        <div className="preset-name-sub">{r.reason}</div>
                      </div>

                      <div className="preset-metric">
                        {preset === "SG" ? (
                          <span className="metric-pill">
                            {r.diff > 0 ? "+" : ""}
                            {r.diff} SG
                          </span>
                        ) : (
                          <span className="metric-pill">{r.count} değişim</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="preset-actions">
              <button className="preset-secondary" onClick={back}>
                Geri
              </button>
              <button className="preset-primary" onClick={onClose}>
                Kapat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
