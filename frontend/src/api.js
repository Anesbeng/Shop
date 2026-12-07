import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { Accept: "application/json" },
  timeout: 60000, // a cold start can take a while: don't treat it as a failure
});

// Cheap request that wakes the free server (it doesn't touch the database)
export const warmUp = () => api.get("/health").catch(() => {});
