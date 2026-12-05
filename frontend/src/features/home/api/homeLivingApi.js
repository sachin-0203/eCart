import apiClient, { getListData } from "../../../lib/api/client";

export const getHomeLivingProducts = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/products/", {
    params: { category: "home-living" },
    signal,
  });

  return getListData(data);
};