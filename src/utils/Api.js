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
  registerUser(userData) {
    console.log(userData);
    return fetch(`${this._baseUrl}/users/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(userData),
    })
  }

  //создание новой группы(отдела)
  createDepartment(departmentData) {
    return fetch(`${this._baseUrl}/departments/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(departmentData),
    })
  }
}

export const api = new Api({
    baseUrl: 'http://127.0.0.1:3001'
})