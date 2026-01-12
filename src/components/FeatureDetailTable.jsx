import "./FeatureDetailTable.css";
import { DOCUMENT_TYPE_LABEL } from "../constants/documentTypes";

export default function FeatureDetailTable({ rows }) {
  if (!rows || !rows.length) {
    return (
      <div className="detail-info">
        Bu feature için veri yok
      </div>
    );
  }

  return (
    <div className="detail-table-card">
      <div className="detail-table-scroll">
        <table className="detail-table">
          <thead>
            <tr>
              <th>Tür</th>
              <th>Veri Adı</th>
              <th>Feature Path</th>
              <th>Kaynak Adı</th>
              <th>File Path</th>
              <th>Revizyon Tarihi</th>
              <th>Paylaşım Tarihi</th>
              <th className="center">SG Adet</th>
              <th>Açıklama</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((r) => (
              <tr key={r.documentId}>
                <td>
                  {DOCUMENT_TYPE_LABEL[r.documentType]}
                </td>

                <td className="link">
                  {r.featureName}
                </td>

                <td>{r.featurePath || "-"}</td>

                <td className="doc-name">
                  {r.documentName}
                </td>

                <td className="path">
                  {r.filePath}
                </td>

                <td>
                  {r.revisionDate
                    ? new Date(r.revisionDate).toLocaleDateString("tr-TR")
                    : "-"}
                </td>

                <td>
                  {r.sharingDate
                    ? new Date(r.sharingDate).toLocaleDateString("tr-TR")
                    : "-"}
                </td>

                <td className="center">
                  {r.sgCount ?? "-"}
                </td>

                <td>
                  {r.description || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
