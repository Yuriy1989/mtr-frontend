import { HEADERTHISCONTENTTYPE, SERVERNAME } from "../constants/server";

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //авторизацмя в системе
  async login(data) {
    return await this._request(`${this._url}/auth/login`, {
      method: 'POST',
      headers: this._headers,
      body: JSON.stringify({
        "email": data.email,
        "password": data.password
      })
    })
  }

    //обновление токена
  async refreshToken(refreshToken) {
    return await this._request(`${this._url}/auth/token`, {
      method: 'POST',
      headers: this._headers,
      body: JSON.stringify({
        "token": refreshToken
      })
    })
  }

    //выход из системы
  async logout(data) {
    return await this._request(`${this._url}/auth/logout`, {
      method: 'POST',
      headers: this._headers,
      body: JSON.stringify({
        "token": data
      })
    })
  }
}

export const api = new Api({
  baseUrl: SERVERNAME
})