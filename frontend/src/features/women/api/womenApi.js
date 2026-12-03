import apiClient, { getListData } from "../../../lib/api/client";

export const getWomenProducts = async () => {
  const { data } = await apiClient.get("/products/?category=women");
  return getListData(data);
};