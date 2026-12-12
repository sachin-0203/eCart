import apiClient, {getListData} from "../../../lib/api/client";

export const getBrandsByCategory = async (categorySlug, { signal } = {}) => {
  const response = await apiClient.get("/brand/", {
    params: {
      category: categorySlug,
    },
    signal,
  });

  return getListData(response.data);
};