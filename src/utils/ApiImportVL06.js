import { SERVERNAME } from "../constants/server";
import toISODate from "./toISODate";
import { api as auth } from "./ApiAuth"; // 👈 используем общий клиент с токеном

class ApiImportVL06 {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  async createMTRFromImportVL06(data) {
    const payload = data.map(({ vacationOfTheMaterial, status, ...rest }) => {
      const n = typeof status === "number" ? status : parseInt(status, 10);
      return {
        ...rest,
        status: Number.isFinite(n) ? n : 10,
        vacationOfTheMaterial: toISODate(vacationOfTheMaterial),
      };
    });

    return auth._request(`/vl06/bulk`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async vl06(payload) {
    return auth._request(`/vl06`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async updateVl06(id, dto) {
    return auth._request(`/vl06/${id}`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  }

  async updateStatus(id, status) {
    // бек ждёт объект { status }, раньше отправлялся просто number
    return auth._request(`/vl06/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  async getMTRFromImportVL06ForZapiski({ unusedOnly = true, allowedZapiskaId } = {}) {
    const qs = new URLSearchParams();
    if (unusedOnly) qs.set("unusedOnly", "1");
    if (allowedZapiskaId) qs.set("allowedZapiskaId", String(allowedZapiskaId));
    const q = qs.toString();
    return auth._request(`/vl06${q ? `?${q}` : ""}`, { method: "GET" });
  }
}

export const api = new ApiImportVL06({ baseUrl: SERVERNAME });
