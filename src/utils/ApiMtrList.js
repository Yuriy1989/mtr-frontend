import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class ApiMtrList {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  createMtrList(data) {
    return fetch(`${this._baseUrl}/mtr-list`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  getMtrList() {
    return fetch(`${this._baseUrl}/mtr-list`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }
}

export const api = new ApiMtrList({
  baseUrl: SERVERNAME
})