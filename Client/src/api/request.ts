import axios, { type AxiosInstance, type AxiosResponse } from 'axios';
import type { ApiResponse } from '@/types/api';

const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 60000,
});

request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<unknown>>) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message ?? error.message ?? '网络请求失败';
      return Promise.reject(new Error(message));
    }

    const message = error instanceof Error ? error.message : '未知错误';
    return Promise.reject(new Error(message));
  },
);

export default request;

export async function unwrapApiResponse<T>(response: AxiosResponse<ApiResponse<T>>): Promise<T> {
  const payload = response.data;

  if (!payload.success || payload.data === undefined) {
    throw new Error(payload.message ?? '请求失败');
  }

  return payload.data;
}
