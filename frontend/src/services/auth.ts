import axios from "axios";
import type { LoginForm, RegisterForm, User } from "../types";

const API_URL = import.meta.env.VITE_API_URL;

export const authService = {
  async login(data: LoginForm) {
    const response = await axios.post(`${API_URL}/auth/login`, data);
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
    }
    return response.data;
  },

  async register(data: RegisterForm) {
    const response = await axios.post(`${API_URL}/auth/register`, data);
    return response.data;
  },

  logout() {
    localStorage.removeItem("token");
  },

  getToken() {
    return localStorage.getItem("token");
  },
};
