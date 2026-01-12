import { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getDocuments } from "../api/documentApi";
import { importExcel } from "../api/importApi";
import { DOCUMENT_TYPE_LABEL } from "../constants/documentTypes";
import PresetFilterMenu from "./PresetFilterMenu"; // ✅ DOSYA ADIN SANA GÖRE
import "./FeatureDocumentTable.css";

function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("tr-TR");
}

export default function FeatureDocumentTable() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [importing, setImporting] = useState(false);

  // ✅ preset modal state
  const [presetOpen, setPresetOpen] = useState(false);

  /* =====================
     DATA LOAD
  ===================== */
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getDocuments();
      setRows(data);
    } catch {
      setError("Veriler alınamadı");
    } finally {
      setLoading(false);
    }
  };

  /* =====================
     IMPORT HANDLER
  ===================== */
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);

      // ⚠️ şimdilik sabit documentType = 1
      await importExcel(file, 1);

      await loadData();
    } catch {
      alert("Excel import başarısız");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  /* =====================
     FILTER + GROUP
  ===================== */
  const summarizedRows = useMemo(() => {
    const baseRows = !search.trim()
      ? rows
      : rows.filter((r) => {
          const q = search.toLowerCase();
          return (
            r.featureName?.toLowerCase().includes(q) ||
            r.featurePath?.toLowerCase().includes(q) ||
            r.documentName?.toLowerCase().includes(q) ||
            r.filePath?.toLowerCase().includes(q) ||
            DOCUMENT_TYPE_LABEL[r.documentType]?.toLowerCase().includes(q)
          );
        });

    const map = {};

    baseRows.forEach((r) => {
      const current = map[r.featureId];
      if (!current) {
        map[r.featureId] = r;
        return;
      }

      const cDate = current.sharingDate ? new Date(current.sharingDate) : null;
      const nDate = r.sharingDate ? new Date(r.sharingDate) : null;

      if (nDate && (!cDate || nDate > cDate)) {
        map[r.featureId] = r;
      }
    });

    return Object.values(map);
  }, [rows, search]);

  if (loading) return <div className="info">Yükleniyor…</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="table-card">
      {/* =====================
          TOOLBAR
      ===================== */}
      <div className="table-toolbar">
        {/* SOL TARAF */}
        <div className="table-toolbar-left">
          <input
            type="text"
            placeholder="Ara (Feature, Path, Doküman, Tür...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="table-search"
          />

          <button
            className="import-btn"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
          >
            {importing ? "Import ediliyor…" : "Excel Import"}
          </button>

          <button
            className="preset-btn"
            onClick={() => setPresetOpen(true)}
          >
            Ön Tanımlı Filtreleme
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xls,.xlsx"
            hidden
            onChange={handleImport}
          />
        </div>

        {/* SAĞ TARAF */}
        <div className="table-toolbar-right">
          <span className="table-count">{summarizedRows.length} feature</span>
        </div>
      </div>

      {/* =====================
          TABLE
      ===================== */}
      <div className="table-scroll">
        <table className="feature-table">
          <thead>
            <tr>
              <th>Tür</th>
              <th>Veri Adı</th>
              <th>Feature Path</th>
              <th>Kaynak Adı</th>
              <th>File Path</th>
              <th>Revizyon Tarihi</th>
              <th>Paylaşım Tarihi</th>
              <th>SG Adet</th>
              <th>Açıklama</th>
            </tr>
          </thead>

          <tbody>
            {summarizedRows.map((r) => (
              <tr key={r.featureId}>
                <td>{DOCUMENT_TYPE_LABEL[r.documentType]}</td>

                <td
                  className="link"
                  onClick={() => navigate(`/features/${r.featureId}`)}
                >
                  {r.featureName}
                </td>

                <td>{r.featurePath || "-"}</td>
                <td>{r.documentName}</td>
                <td className="path">{r.filePath}</td>
                <td>{formatDate(r.revisionDate)}</td>
                <td>{formatDate(r.sharingDate)}</td>
                <td className="center">{r.sgCount ?? "-"}</td>
                <td>-</td>
              </tr>
            ))}

            {!summarizedRows.length && (
              <tr>
                <td colSpan={9} className="no-data">
                  Sonuç bulunamadı
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ MODAL TABLO DIŞINDA */}
      {presetOpen && (
        <PresetFilterMenu
          rows={rows}
          onClose={() => setPresetOpen(false)}
        />
      )}
    </div>
  );
}
