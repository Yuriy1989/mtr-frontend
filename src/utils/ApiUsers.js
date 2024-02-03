import { SERVERNAME } from '../constants/server'

const headersWithContentType = { "Content-Type": "application/json" };

class ApiUser {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //создание нового пользователя
  createUser(data) {
    data.department = +data.department;
    return fetch(`${this._baseUrl}/users`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //получение всех пользователей
  getUsers() {
    return fetch(`${this._baseUrl}/users`, {
      method: 'GET',
      headers: headersWithContentType,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  deleteUsers(data) {
    const dataDeleteUser = {
      id: data[0].id,
    }
    return fetch (`${this._baseUrl}/users`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(dataDeleteUser),
    })
  }
}

export const apiUsers = new ApiUser({
  baseUrl: SERVERNAME,
})