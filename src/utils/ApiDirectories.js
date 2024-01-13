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

  //удаление группы(отдела)
  deleteDepartment(data) {
    return fetch(`${this._baseUrl}/departments`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //создание нового филиала
  createFilial(data) {
    return fetch(`${this._baseUrl}/filials/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //получение всех филиалов
  getFilialsAll() {
    return fetch(`${this._baseUrl}/filials`, {
      method: 'GET',
      headers: headersWithContentType,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //редактирование филиала
  patchFilial(data) {
    return fetch(`${this._baseUrl}/filials`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //удаление филиала
  deleteFilial(data) {
    return fetch(`${this._baseUrl}/filials`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //создание нового склада
  createStorage(data) {
    return fetch(`${this._baseUrl}/storages/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //получение всех складов
  getStoragesAll() {
    return fetch(`${this._baseUrl}/storages`, {
      method: 'GET',
      headers: headersWithContentType,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //редактирование склада
  patchStorage(data) {
    return fetch(`${this._baseUrl}/storages`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //удаление склада
  deleteStorage(data) {
    return fetch(`${this._baseUrl}/storages`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //создание нового региона
  createRegion(data) {
    return fetch(`${this._baseUrl}/regions/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //получение всех регионов
  getRegionsAll() {
    return fetch(`${this._baseUrl}/regions`, {
      method: 'GET',
      headers: headersWithContentType,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //редактирование региона
  patchRegion(data) {
    return fetch(`${this._baseUrl}/regions`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //удаление региона
  deleteRegion(data) {
    return fetch(`${this._baseUrl}/regions`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //создание новой единицы измерения
  createDimension(data) {
    return fetch(`${this._baseUrl}/dimensions/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //получение всех единиц измерений
  getDimensionsAll() {
    return fetch(`${this._baseUrl}/dimensions`, {
      method: 'GET',
      headers: headersWithContentType,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //редактирование единицы измерения
  patchDimension(data) {
    return fetch(`${this._baseUrl}/dimensions`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //удаление единицы измерения
  deleteDimension(data) {
    return fetch(`${this._baseUrl}/dimensions`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //создание нового режима доставки
  createDeliverie(data) {
    return fetch(`${this._baseUrl}/deliveries/`, {
      method: 'POST',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //получение всех режимов доставки
  getDeliveriesAll() {
    return fetch(`${this._baseUrl}/deliveries`, {
      method: 'GET',
      headers: headersWithContentType,
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //редактирование режима доставки
  patchDeliverie(data) {
    return fetch(`${this._baseUrl}/deliveries`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

  //удаление режима доставки
  deleteDeliverie(data) {
    return fetch(`${this._baseUrl}/deliveries`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(data),
    })
  }

    //создание нового объекта
    createActivitie(data) {
      return fetch(`${this._baseUrl}/activities/`, {
        method: 'POST',
        headers: headersWithContentType,
        body: JSON.stringify(data),
      })
        .then(res => res.ok ? res.json() : Promise.reject(res.status))
        .catch(console.log)
    }

    //получение всех объектов
    getActivitiesAll() {
      return fetch(`${this._baseUrl}/activities`, {
        method: 'GET',
        headers: headersWithContentType,
      })
        .then(res => res.ok ? res.json() : Promise.reject(res.status))
        .catch(console.log)
    }

    //редактирование объекта
    patchActivitie(data) {
      return fetch(`${this._baseUrl}/activities`, {
        method: 'PATCH',
        headers: headersWithContentType,
        body: JSON.stringify(data),
      })
    }

    //удаление объекта
    deleteActivitie(data) {
      return fetch(`${this._baseUrl}/activities`, {
        method: 'DELETE',
        headers: headersWithContentType,
        body: JSON.stringify(data),
      })
    }
}

export const api = new Api({
  baseUrl: 'http://127.0.0.1:3001'
})