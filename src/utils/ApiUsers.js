import { SERVERNAME } from '../constants/server'

const headersWithContentType = { "Content-Type": "application/json" };

class ApiUser {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //создание нового пользователя
  createUser(data) {
    console.log('api data', data)
    data.departmentId = +data.departmentId;
    return fetch(`${this._baseUrl}/users`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res : Promise.reject(res.status))
      .catch(console.log)
  }

  setUser() {
    return fetch(`${this._baseUrl}`, {
      method: 'GET',
    })
      .then(res => res.ok ? res : Promise.reject(res.status))
      .catch(console.log)
  }
}

export const apiUsers = new ApiUser({
  baseUrl: SERVERNAME,
})