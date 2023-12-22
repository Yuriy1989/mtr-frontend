class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  setUser() {
    return fetch(`${this._baseUrl}`, {
       method: 'GET',
    })
    //  .then(res => res.json())
    //  .then((data) => {
    //     console.log(data);
    //   })
    }
}

export const api = new Api({
    baseUrl: 'http://127.0.0.1:3001'
})