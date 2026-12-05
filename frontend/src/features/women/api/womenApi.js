import apiClient, { getListData } from "../../../lib/api/client";

export const getWomenProducts = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/products/", {
    params: { category: "women" },
    signal,
  });
  return getListData(data);
};