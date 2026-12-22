import apiClient, { getListData } from "../../../lib/api/client";
import BACKEND_URL from "../../../../config";

export const getBannerImageUrl = (image) => {
  const imagePath = typeof image === "string" ? image : image?.url;
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  if (imagePath.startsWith("/")) return `${BACKEND_URL}${imagePath}`;
  return new URL(imagePath, `${BACKEND_URL}/`).toString();
};

export const getBanners = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/banner/", { signal });
  return getListData(data);
};

export const getBannerByCategory = async (CategorySlug, {signal} ={}) => {
  const { data } = await apiClient.get("/banner/", {
    params : {
      category: CategorySlug
    },
    signal
  });

  return getListData(data);
}