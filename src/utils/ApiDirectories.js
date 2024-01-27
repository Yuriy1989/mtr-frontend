import { SERVERNAME } from '../constants/server'

const headersWithContentType = { "Content-Type": "application/json" };

class Api {
  constructor(options) {
    this._baseUrl = options.baseUrl;
  }

  //создание новой группы(отдела)
  createDepartment(data) {
    return fetch(`${this._baseUrl}/departments`, {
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
    const dataPatch = {
      id: data.id,
      nameDepartment: data.name,
      numberDepartment: data.numberDepartment,
    }
    return fetch(`${this._baseUrl}/departments`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(dataPatch),
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .catch(console.log)
  }

  //удаление группы(отдела)
  deleteDepartment(data) {
    const id = {
      id: data[0].id
    };
    return fetch(`${this._baseUrl}/departments`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(id),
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
    const dataPatch = {
      id: data.id,
      nameFilial: data.nameFilial,
    }
    return fetch(`${this._baseUrl}/filials`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(dataPatch),
    })
  }

  //удаление филиала
  deleteFilial(data) {
    const id = {
      id: data[0].id,
    };
    return fetch(`${this._baseUrl}/filials`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(id),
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
    const dataUpdate = {
      id: data.id,
      name: data.name,
    }
    return fetch(`${this._baseUrl}/storages`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(dataUpdate),
    })
  }

  //удаление склада
  deleteStorage(data) {
    const id = {
      id: data[0].id
    };
    return fetch(`${this._baseUrl}/storages`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(id),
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
    const dataUpdate = {
      id: data.id,
      name: data.name,
    }
    return fetch(`${this._baseUrl}/regions`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(dataUpdate),
    })
  }

  //удаление региона
  deleteRegion(data) {
    const id = {
      id: data[0].id
    };
    return fetch(`${this._baseUrl}/regions`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(id),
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
    const dataPatch = {
      id: data.id,
      nameDimension: data.nameDimension,
    }
    return fetch(`${this._baseUrl}/dimensions`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(dataPatch),
    })
  }

  //удаление единицы измерения
  deleteDimension(data) {
    const id = {
      id: data[0].id,
    };
    return fetch(`${this._baseUrl}/dimensions`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(id),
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
    const dataPatch = {
      id: data.id,
      nameDelivery: data.nameDelivery,
    }
    return fetch(`${this._baseUrl}/deliveries`, {
      method: 'PATCH',
      headers: headersWithContentType,
      body: JSON.stringify(dataPatch),
    })
  }

  //удаление режима доставки
  deleteDeliverie(data) {
    const id = {
      id: data[0].id,
    };
    return fetch(`${this._baseUrl}/deliveries`, {
      method: 'DELETE',
      headers: headersWithContentType,
      body: JSON.stringify(id),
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
      const dataPatch = {
        id: data.id,
        nameActivity: data.nameActivity,
      }
      return fetch(`${this._baseUrl}/activities`, {
        method: 'PATCH',
        headers: headersWithContentType,
        body: JSON.stringify(dataPatch),
      })
    }

    //удаление объекта
    deleteActivitie(data) {
      const id = {
        id: data[0].id,
      };
      return fetch(`${this._baseUrl}/activities`, {
        method: 'DELETE',
        headers: headersWithContentType,
        body: JSON.stringify(id),
      })
    }
}

export const api = new Api({
  baseUrl: SERVERNAME
})