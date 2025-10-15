import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000"
});

export const fetchUsageStats = async () => {
  const res = await api.get("/admin/usage");
  return res.data;
};

export const resetLimits = async (apiKey) => {
  const res = await api.post(`/admin/reset/${apiKey}`);
  return res.data;
};
