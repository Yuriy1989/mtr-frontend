import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class ApiImportVL06 {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  createMTRFromImportVL06(data) {
    console.log('data', data);
    return fetch(`${this._baseUrl}/vl06`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  geMTRFromImportVL06ForZapiski() {
    return fetch(`${this._baseUrl}/vl06`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }
}

export const api = new ApiImportVL06({
  baseUrl: SERVERNAME
})