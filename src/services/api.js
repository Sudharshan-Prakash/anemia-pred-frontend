/**
 * src/services/api.js
 * Central API layer — all backend calls go through here.
 * Automatically attaches the JWT token to every protected request.
 */

import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ── Axios instance ────────────────────────────────────────────────────
const api = axios.create({ baseURL: BASE_URL });

// Attach Bearer token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If token expired, clear storage and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────
export const registerUser = (data) =>
  api.post("/auth/register", data);

export const loginUser = (data) =>
  api.post("/auth/login", data);

// ── Predict ───────────────────────────────────────────────────────────
export const analyzeImage = (formData) =>
  api.post("/predict", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// ── History ───────────────────────────────────────────────────────────
export const getHistory = (page = 1, limit = 20) =>
  api.get(`/history?page=${page}&limit=${limit}`);

export const getAnalysis = (id) =>
  api.get(`/history/${id}`);

export const deleteAnalysis = (id) =>
  api.delete(`/history/${id}`);
