import { useState } from "react";
import SimplePivotTable from "./SimplePivotTable";
import "./DashboardPivotTable.css";

/* =======================
   AVAILABLE FIELDS
======================= */
const AVAILABLE_FIELDS = [
  { key: "documentType", label: "Tür" },
  { key: "featureName", label: "Veri Adı" },
  { key: "featurePath", label: "Feature Path" },
  { key: "documentName", label: "Kaynak Adı" },
  { key: "filePath", label: "File Path" },
  { key: "revisionDate", label: "Revizyon Tarihi" },
  { key: "sharingDate", label: "Paylaşım Tarihi" },
  { key: "sgCount", label: "SG Adet" },
  { key: "description", label: "Açıklama" }
];

/* =======================
   MAIN COMPONENT
======================= */
export default function DashboardPivotTable({ data }) {
  const [rows, setRows] = useState([]);
  const [cols, setCols] = useState([]);
  const [values, setValues] = useState([]);
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="pivot-config">
        <h3>Pivot Alanları</h3>

        <FieldSelector
          title="Satırlar"
          selected={rows}
          onChange={setRows}
        />

        <FieldSelector
          title="Sütunlar"
          selected={cols}
          onChange={setCols}
        />

        <ValueSelector
          title="Değerler"
          selected={values}
          onChange={setValues}
        />

        <button
          disabled={!rows.length || !values.length}
          onClick={() => setOpen(true)}
        >
          Oluştur
        </button>
      </div>

      {open && (
        <div className="pivot-modal-overlay">
          <div className="pivot-modal">
            <div className="pivot-modal-header">
              <h3>Pivot Analizi</h3>
              <button onClick={() => setOpen(false)}>✕</button>
            </div>

            <div className="pivot-modal-body">
              <SimplePivotTable
                data={data}
                rows={rows}
                cols={cols}
                values={values}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* =======================
   FIELD SELECTOR (ROWS/COLS)
======================= */
function FieldSelector({ title, selected, onChange }) {
  const [open, setOpen] = useState(false);

  const toggle = key => {
    onChange(
      selected.includes(key)
        ? selected.filter(k => k !== key)
        : [...selected, key]
    );
  };

  return (
    <div className="pivot-dropdown-wrapper">
      <div className="pivot-dropdown-title">{title}</div>

      <div
        className="pivot-dropdown-input"
        onClick={() => setOpen(o => !o)}
      >
        {selected.length ? selected.join(", ") : "Seçiniz"}
        <span className="pivot-caret">▾</span>
      </div>

      {open && (
        <div className="pivot-dropdown-menu">
          {AVAILABLE_FIELDS.map(f => (
            <label key={f.key} className="pivot-dropdown-item">
              <input
                type="checkbox"
                checked={selected.includes(f.key)}
                onChange={() => toggle(f.key)}
              />
              {f.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}


/* =======================
   VALUE SELECTOR (WITH AGG)
======================= */
function ValueSelector({ title, selected, onChange }) {
  const [open, setOpen] = useState(false);

  const toggle = key => {
    onChange(
      selected.includes(key)
        ? selected.filter(k => k !== key)
        : [...selected, key]
    );
  };

  return (
    <div className="pivot-dropdown-wrapper">
      <div className="pivot-dropdown-title">{title}</div>

      <div
        className="pivot-dropdown-input"
        onClick={() => setOpen(o => !o)}
      >
        {selected.length ? selected.join(", ") : "Seçiniz"}
        <span className="pivot-caret">▾</span>
      </div>

      {open && (
        <div className="pivot-dropdown-menu">
          {AVAILABLE_FIELDS.map(f => (
            <label key={f.key} className="pivot-dropdown-item">
              <input
                type="checkbox"
                checked={selected.includes(f.key)}
                onChange={() => toggle(f.key)}
              />
              {f.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

