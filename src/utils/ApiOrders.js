import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //создание распоряжения
  createOrder(data) {
    console.log('data', data);
    const createUser = 'yura';
    const dataTest = {
      ...data,
      createUser,
    }
    return fetch(`${this._baseUrl}/orders`, {
      method: 'POST',
      headers: HEADERTHISCONTENTTYPE,
      body: JSON.stringify(dataTest),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }
}

export const api = new Api({
  baseUrl: SERVERNAME
})