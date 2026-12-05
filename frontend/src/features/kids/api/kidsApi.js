import apiClient, { getListData } from "../../../lib/api/client";

export const getKidsProducts = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/products/", {
    params: { category: "kids" },
    signal,
  });

  return getListData(data);
};