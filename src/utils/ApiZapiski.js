import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class ApiZapiski {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  createZapiski() {
    return fetch(`${this._baseUrl}/zapiski`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  getDataForZapiski() {
    console.log('1');
    return fetch(`${this._baseUrl}/vl06`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }
}

export const api = new ApiZapiski({
  baseUrl: SERVERNAME
})