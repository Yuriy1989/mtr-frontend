import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //создание распоряжения
  createOrder(data) {
    const user = 2;
    const dataTest = {
     region: data.regions,
     storage: data.storage,
     user,
    }
    console.log('dataTest', dataTest);
    return fetch(`${this._baseUrl}/orders`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(dataTest),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  getOrders() {
    return fetch(`${this._baseUrl}/orders`, {
      method: 'GET',
      headers: HEADERTHISCONTENTTYPE,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  getOrderById(id) {
    return fetch(`${this._baseUrl}/orders/${id}`, {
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