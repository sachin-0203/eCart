import apiClient, { getListData } from "../../../lib/api/client";

export const getElectronicsProducts = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/products/", {
    params: { category: "electronics" },
    signal,
  });

  return getListData(data);
};
