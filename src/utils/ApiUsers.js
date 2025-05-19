import { SERVERNAME } from "../constants/server";

const headersWithContentType = { "Content-Type": "application/json" };

class ApiUser {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //создание нового пользователя
  createUser(data) {
    console.log("update data", data);
    data.department = +data.department;
    if (data.storage) {
      data.storage = +data.storage;
    }
    if (data.region) {
      data.region = +data.region;
    }
    console.log("data", data);
    return fetch(`${this._baseUrl}/users`, {
      method: "POST",
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .catch((err) => {
        console.error("Ошибка запроса:", err);
        return Promise.reject(err); // <== важно вернуть, чтобы не было undefined
      });
  }

  patchUser(data) {
    data.department = +data.department;
    if (data.storage) {
      data.storage = +data.storage;
    }
    if (data.region) {
      data.region = +data.region;
    }
    console.log("dataUpdate", data);
    return fetch(`${this._baseUrl}/users`, {
      method: "PATCH",
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .catch((err) => {
        console.error("Ошибка запроса:", err);
        return Promise.reject(err); // <== важно вернуть, чтобы не было undefined
      });
  }

  //получение всех пользователей
  getUsers() {
    return fetch(`${this._baseUrl}/users`, {
      method: "GET",
      headers: headersWithContentType,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .catch(console.log);
  }

  deleteUsers(data) {
    const dataDeleteUser = {
      id: data[0].id,
    };
    return fetch(`${this._baseUrl}/users`, {
      method: "DELETE",
      headers: headersWithContentType,
      body: JSON.stringify(dataDeleteUser),
    });
  }
}

export const apiUsers = new ApiUser({
  baseUrl: SERVERNAME,
});
