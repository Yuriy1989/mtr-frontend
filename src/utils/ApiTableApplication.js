import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class ApiTableApplications {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //сохрание данных из таблицы Приложения 3
  createTableApplication(data) {
    console.log('createTableApplication', data);
    return fetch(`${this._baseUrl}/table-applications`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //выгрузка данных из таблицы по ID Приложения 3
  getTableApplicationById(id) {
    return fetch(`${this._baseUrl}/table-applications/${id}`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

   //выгрузка всех данных
  getTableApplications() {
    return fetch(`${this._baseUrl}/table-applications`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  patchTableApplication(data) {
    console.log('patchTableApplication', data);
    return fetch(`${this._baseUrl}/table-applications`, {
      method: 'PATCH',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
  }

  deleteTableApplication(data) {
    return fetch(`${this._baseUrl}/table-applications`, {
      method: 'DELETE',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
  }
}

export const api = new ApiTableApplications({
  baseUrl: SERVERNAME
})