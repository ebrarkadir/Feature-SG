import api from "./api";

export const getDocuments = async () => {
  const res = await api.get("/documents");
  return res.data;
};
