import axios from "axios";

/**
 * Excel import endpoint çağrısı
 * @param {File} file - Excel dosyası (.xls / .xlsx)
 * @param {number} documentType - enum karşılığı (örn: 1)
 */
export async function importExcel(file, documentType) {
  if (!file) {
    throw new Error("Dosya seçilmedi");
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post(
    `/api/import/excel?documentType=${documentType}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
}
