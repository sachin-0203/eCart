import apiClient, { getListData } from "../../../lib/api/client";

const createPayload = (banner) => {
  const payload = new FormData();

  Object.entries(banner).forEach(([field, value]) => {
    if (
      value === undefined ||
      value === null ||
      (value === "" && field !== "category")
    ) {
      return;
    }
    if (field === "image" && !(value instanceof File)) return;
    payload.append(field, value instanceof File ? value : String(value));
  });

  return payload;
};

export const getBanners = async ({ signal } = {}) => {
  const { data } = await apiClient.get("/banner/", { signal });
  return getListData(data);
};

export const getBannerPage = async ({ page = 1, signal } = {}) => {
  const { data } = await apiClient.get("/banner/", {
    params: { page },
    signal,
  });
  return data;
};

export const createBanner = async (banner) => {
  const { data } = await apiClient.post("/banner/", createPayload(banner), {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const updateBanner = async (bannerId, banner) => {
  const { data } = await apiClient.patch(
    `/banner/${bannerId}/`,
    createPayload(banner),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return data;
};

export const deleteBanner = async (bannerId) => {
  await apiClient.delete(`/banner/${bannerId}/`);
};
