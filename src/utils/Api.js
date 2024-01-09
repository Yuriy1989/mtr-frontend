const headersWithContentType = { "Content-Type": "application/json" };

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  setUser() {
    return fetch(`${this._baseUrl}`, {
       method: 'GET',
    })
     .then(res => res.ok ? res : Promise.reject(res.status))
     .catch(console.log)
    }

  //создание нового пользователя
  registerUser(data) {
    return fetch(`${this._baseUrl}/users/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //создание новой группы(отдела)
  createDepartment(data) {
    return fetch(`${this._baseUrl}/departments/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
    .then(res => res.ok ? res.json() : Promise.reject(res.status))
    .catch(console.log)
  }

  //получение всех групп(отделов)
  getDepartmentsAll() {
    return fetch(`${this._baseUrl}/departments`, {
      method: 'GET',
      headers: headersWithContentType,
    })
    .then(res => res.ok ? res.json() : Promise.reject(res.status))
    .catch(console.log)
  }

  //редактирование группы(отдела)
  patchDepartment(data) {
    return fetch(`${this._baseUrl}/departments`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }
}

export const api = new Api({
    baseUrl: 'http://127.0.0.1:3001'
})