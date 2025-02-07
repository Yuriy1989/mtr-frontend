import { SERVERNAME } from "../constants/server";

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }
}

export const api = new Api({
  baseUrl: SERVERNAME
})