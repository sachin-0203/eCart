import apiClient, { getListData } from "../../../lib/api/client";

export const getBeautyProducts = async () => {
  const { data } = await apiClient.get("/products/?category=beauty");
  return getListData(data);
};