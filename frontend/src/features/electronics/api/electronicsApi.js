import apiClient, { getListData } from "../../../lib/api/client";
import { getBrandsByCategory } from "../../admin/api/brandApi";

export const getElectronicsProducts = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/products/", {
    params: { category: "electronics" },
    signal,
  });

  return getListData(data);
};

export const getElectronicBrand = async ({ signal } = {}) => {
  const data = await getBrandsByCategory("electronics", { signal });
  return getListData(data);
};