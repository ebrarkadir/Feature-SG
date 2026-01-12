import { useState } from "react";

export default function PivotFieldDropdown({
  title,
  fields,
  selected,
  onChange
}) {
  const [open, setOpen] = useState(false);

  const toggle = (key) => {
    if (selected.includes(key)) {
      onChange(selected.filter(k => k !== key));
    } else {
      onChange([...selected, key]);
    }
  };

  const selectedLabels = fields
    .filter(f => selected.includes(f.key))
    .map(f => f.label);

  return (
    <div className="pivot-dropdown-wrapper">
      <div className="pivot-dropdown-title">{title}</div>

      <div
        className="pivot-dropdown-input"
        onClick={() => setOpen(o => !o)}
      >
        {selectedLabels.length
          ? selectedLabels.join(", ")
          : "Seçiniz"}
        <span className="pivot-caret">▾</span>
      </div>

      {open && (
        <div className="pivot-dropdown-menu">
          {fields.map(f => (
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
