import apiClient, { getListData } from "../../../lib/api/client";

export const getProductsByCategory = async (
  categorySlug,
  { signal } = {}
) => {
  const { data } = await apiClient.get("/products/", {
    params: { category: categorySlug },
    signal,
  });
  return getListData(data);
};