import { useMemo } from "react";

/* =======================
   HELPERS
======================= */

function isValidDate(value) {
  if (!value) return false;
  const d = new Date(value);
  return !isNaN(d.getTime());
}

function formatValue(val) {
  if (val === null || val === undefined) return "—";

  if (val instanceof Date) {
    return val.toLocaleDateString("tr-TR");
  }

  if (typeof val === "string" && isValidDate(val)) {
    return new Date(val).toLocaleDateString("tr-TR");
  }

  return val;
}

/**
 * 🔥 DOĞRU AGGREGATION
 * number  -> SUM
 * string  -> FIRST VALUE
 * date    -> FIRST VALUE
 */
function aggregate(prev, value) {
  if (value === null || value === undefined) return prev;

  // NUMBER → SUM
  if (typeof value === "number") {
    return (prev || 0) + value;
  }

  // DATE → FIRST
  if (isValidDate(value)) {
    return prev ?? new Date(value);
  }

  // STRING → FIRST
  if (typeof value === "string") {
    return prev ?? value;
  }

  return prev;
}

/* =======================
   BUILD PIVOT
======================= */

function buildPivot({ data, rows, cols, values }) {
  const result = {};

  data.forEach((item) => {
    /* === ROW KEY === */
    const rowValues = rows.map((r) => item[r] ?? "—");
    const rowKey = rowValues.join(" || ");

    /* === COLUMN KEY === */
    const colValues = cols.map((c) => item[c] ?? "—");
    const colKey = colValues.join(" || ");

    if (!result[rowKey]) {
      result[rowKey] = {
        __rowValues: rowValues,
        __cols: {},
      };
    }

    if (!result[rowKey].__cols[colKey]) {
      result[rowKey].__cols[colKey] = {
        __colValues: colValues,
        __values: {},
      };
    }

    values.forEach((v) => {
      const prev =
        result[rowKey].__cols[colKey].__values[v];

      result[rowKey].__cols[colKey].__values[v] =
        aggregate(prev, item[v]);
    });
  });

  return result;
}

/* =======================
   COMPONENT
======================= */

export default function SimplePivotTable({
  data = [],
  rows = [],
  cols = [],
  values = [],
}) {
  const pivot = useMemo(
    () => buildPivot({ data, rows, cols, values }),
    [data, rows, cols, values]
  );

  /* === UNIQUE COLUMN HEADERS === */
  const columnKeys = useMemo(() => {
    const map = new Map();

    Object.values(pivot).forEach((row) => {
      Object.entries(row.__cols).forEach(([key, obj]) => {
        map.set(key, obj.__colValues);
      });
    });

    return Array.from(map.entries()); // [key, colValues[]]
  }, [pivot]);

  return (
    <div className="pivot-table-scroll">
      <table className="pivot-table">
        <thead>
          <tr>
            {/* === INTERSECTION CELL === */}
            <th className="pivot-row-header">
              <div className="pivot-col-chip">
                <div className="pivot-row-chip">
                  <span className="pivot-row-label">Satırlar</span>
                  <span className="pivot-row-value">
                    {rows.join(" / ")}
                  </span>
                </div>

                <div className="pivot-row-chip">
                  <span className="pivot-row-label">Sütunlar</span>
                  <span className="pivot-row-value">
                    {cols.join(" / ")}
                  </span>
                </div>

                <div className="pivot-row-chip">
                  <span className="pivot-row-label">Değerler</span>
                  <span className="pivot-row-value">
                    {values.join(" / ")}
                  </span>
                </div>
              </div>
            </th>

            {/* === COLUMN HEADERS === */}
            {columnKeys.map(([colKey, colValues]) => (
              <th key={colKey} className="pivot-col-header">
                <div className="pivot-col-chip">
                  {colValues.map((val, i) => (
                    <div key={i} className="pivot-row-chip">
                      <span className="pivot-row-value">
                        {formatValue(val)}
                      </span>
                    </div>
                  ))}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {Object.entries(pivot).map(([rowKey, rowObj]) => (
            <tr key={rowKey}>
              {/* === ROW HEADER === */}
              <td className="pivot-row-cell">
                {rowObj.__rowValues.map((val, i) => (
                  <div key={i} className="pivot-row-chip">
                    <span className="pivot-row-value">
                      {formatValue(val)}
                    </span>
                  </div>
                ))}
              </td>

              {/* === VALUE CELLS === */}
              {columnKeys.map(([colKey]) => (
                <td key={colKey} className="pivot-value-cell">
                  {values.map((v) => (
                    <div key={v}>
                      {formatValue(
                        rowObj.__cols[colKey]?.__values[v]
                      )}
                    </div>
                  ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
