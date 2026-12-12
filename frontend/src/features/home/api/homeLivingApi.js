import apiClient, { getListData } from "../../../lib/api/client";
import { getBrandsByCategory } from "../../admin/api/brandApi";

export const getHomeLivingProducts = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/products/", {
    params: { category: "home-living" },
    signal,
  });

  return getListData(data);
};



export const getHomeLivingBrand = async ()=>{
  const { data } = await getBrandsByCategory("homeLiving")
  return getListData(data);
}