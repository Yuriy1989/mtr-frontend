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
}

export const api = new Api({
    baseUrl: 'http://127.0.0.1:3001'
})