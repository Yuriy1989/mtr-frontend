import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //создание распоряжения
  createOrder(data) {
    const createUser = 'yura';
    const dataTest = {
      ...data,
      createUser,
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
}

export const api = new Api({
  baseUrl: SERVERNAME
})