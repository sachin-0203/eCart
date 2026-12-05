import apiClient, { getListData } from "../../../lib/api/client";

export const getDecorationProducts = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/products/", {
    params: { category: "decoration" },
    signal,
  });

  return getListData(data);
};