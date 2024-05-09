import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //создание распоряжения
  createApplication(data) {
    const user = 2;
    const dataTest = {
     user,
     idOrder: data,
    }
    console.log('dataTest', dataTest);
    return fetch(`${this._baseUrl}/applications`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(dataTest),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  getApplications() {
    return fetch(`${this._baseUrl}/applications`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  getApplicationById(id) {
    return fetch(`${this._baseUrl}/applications/${id}`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }
}

export const api = new Api({
  baseUrl: SERVERNAME
})