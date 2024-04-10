import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class ApiTable {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //сохрание данных из таблицы распоряжения
  createTableOrder(data) {
    console.log('data', data);
    return fetch(`${this._baseUrl}/table-order`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  getTableOrders() {
    return fetch(`${this._baseUrl}/orders`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }
}

export const apiTable = new ApiTable({
  baseUrl: SERVERNAME
})