import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class ApiTable {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //сохрание данных из таблицы распоряжения
  createTableOrder(data) {
    return fetch(`${this._baseUrl}/table-order`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //выгрузка данных из таблицы по ID распоряжения
  getTableOrder(id) {
    return fetch(`${this._baseUrl}/table-order/${id}`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

   //выгрузка всех данных
  getTableOrders() {
    return fetch(`${this._baseUrl}/orders`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  patchTableOrder(data) {
    return fetch(`${this._baseUrl}/table-order`, {
      method: 'PATCH',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
  }

  deleteTableOrder(data) {
    console.log('delete row', data)
    return fetch(`${this._baseUrl}/table-order`, {
      method: 'DELETE',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
  }
}

export const apiTable = new ApiTable({
  baseUrl: SERVERNAME
})