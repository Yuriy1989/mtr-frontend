import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";
import { getCookie, setCookie } from "./cookie";

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
    this._headers = {
      ...(HEADERTHISCONTENTTYPE || "application/json"),
      ...(options.headers || {}),
    };
  }

  async _request(path, options = {}) {
    const url = `${this._baseUrl}${path}`;
    const headers = { ...this._headers, ...(options.headers || {}) };
    const token = getCookie("accessToken");

    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(url, { ...options, headers });

    if (res.status === 401) {
      // Если токен истек, пробуем обновить токен
      const refreshed = await this.refreshToken();
      if (refreshed) {
        // Если обновление прошло успешно, пробуем запрос снова
        const newToken = getCookie("accessToken");
        headers.Authorization = `Bearer ${newToken}`;
        return fetch(url, { ...options, headers });
      }
    }

    if (!res.ok) {
      let err;
      try {
        err = await res.json();
      } catch {
        err = { message: `HTTP ${res.status}` };
      }
      const e = new Error(err.message || `HTTP ${res.status}`);
      e.status = res.status;
      e.payload = err;
      throw e;
    }

    if (res.status === 204) return null;
    return res.json();
  }

  // POST /signin -> { access_token, user }
  async login({ username, password }) {
    const data = await this._request(`/signin`, {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    if (data?.access_token) {
      setCookie("accessToken", data.access_token, {
        expires: 15 * 60,
        path: "/",
      });
      setCookie("refreshToken", data.refresh_token, {
        expires: 30 * 24 * 60 * 60,
        path: "/",
      });
    }
    return data;
  }

  // Функция для обновления токенов
  async refreshToken() {
    const res = await fetch(`${this._baseUrl}/auth/refresh-token`, {
      method: "POST",
      credentials: "include", // Для работы с cookies
    });

    if (!res.ok) {
      throw new Error("Ошибка при обновлении токена");
    }

    const data = await res.json();
    setCookie("accessToken", data.access_token, {
      expires: 15 * 60,
      path: "/",
    });
    setCookie("refreshToken", data.refresh_token, {
      expires: 30 * 24 * 60 * 60,
      path: "/",
    });
    return data;
  }

  // GET /me -> { user }
  async getMe() {
    return this._request(`/me`, { method: "GET" });
  }

  async logout() {
    setCookie("accessToken", "", { expires: -1, path: "/" });
    setCookie("refreshToken", "", { expires: -1, path: "/" });
    return true;
  }
}

export const api = new Api({ baseUrl: SERVERNAME });
