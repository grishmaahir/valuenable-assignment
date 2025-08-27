import axios, { AxiosRequestConfig } from "axios";
import type { PolicyCalculationForm, IllustrationResult } from "../types";
import { authService } from "./auth";

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = authService.getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface ApiError {
  message: string;
  status: number;
}

export const illustrationService = {
  async calculate(data: PolicyCalculationForm): Promise<IllustrationResult> {
    try {
      const response = await api.post<IllustrationResult>(
        "/illustrations",
        data
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error((error.response.data as ApiError).message);
      }
      throw new Error("Failed to calculate illustration");
    }
  },

  async getById(id: number): Promise<IllustrationResult> {
    try {
      const response = await api.get<IllustrationResult>(
        `/illustrations/${id}`
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error((error.response.data as ApiError).message);
      }
      throw new Error("Failed to fetch illustration");
    }
  },
};
