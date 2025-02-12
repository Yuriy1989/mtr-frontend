import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class ApiZapiski {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  createTableMtrForZapiski(data) {
    return fetch(`${this._baseUrl}/zapiski`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }
}

export const apiZapiski = new ApiZapiski({
  baseUrl: SERVERNAME
})