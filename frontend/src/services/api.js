import axios from 'axios';
import { storage } from '../utils/storage';

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export const BACKEND_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

const axiosInstance = axios.create({
  baseURL: API_BASE,
  withCredentials: true
});

// Request interceptor: attach Access Token
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = storage.getAccessToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: renew Access Token using Refresh Token on 401 and retry original request
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes('/auth/login') &&
      !originalRequest.url.includes('/auth/refresh')
    ) {
      const refreshToken = storage.getRefreshToken();
      if (!refreshToken) {
        return Promise.reject(new Error(error.response?.data?.message || 'Session expired'));
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return axiosInstance(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data: resBody } = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = resBody.data;
        storage.setTokens(accessToken, newRefreshToken);

        axiosInstance.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        storage.clearAuth();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const message = error.response?.data?.message || error.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);

// Returns standard backend envelope: { success, message, data }
export const api = {
  get: (url, config) => axiosInstance.get(url, config).then((res) => res.data),
  post: (url, body, config) => axiosInstance.post(url, body, config).then((res) => res.data),
  put: (url, body, config) => axiosInstance.put(url, body, config).then((res) => res.data),
  delete: (url, config) => axiosInstance.delete(url, config).then((res) => res.data)
};
