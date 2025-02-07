
import { Divider, Form, Input, Select, Typography, Popconfirm } from 'antd';
import SubmitButton from '../components/button/Button';
import EditableCell from '../components/editTableCell/EditTableCell';
import { api } from '../utils/ApiDirectories';
import { apiUsers } from '../utils/ApiUsers';
import { useContext, useEffect, useState } from 'react';
import TableDirectories from '../components/dataTable/DataTable';
import { v4 as uuidv4 } from 'uuid';
import {TextContext} from '../components/app/App';

const { Option } = Select;

const Users = () => {
  const [formInput] = Form.useForm();
  const [form] = Form.useForm();
  const [departments, setDepartments] = useState([]); //филиалы
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады
  const [users, setUsers] = useState([]); //пользователи
  const [editingKey, setEditingKey] = useState('');
  const isEditing = (record) => record.key === editingKey;

  //параметры самой таблицы, кол-во колонок, их названия и другое
  const columns = [
    {
      title: '#',
      dataIndex: 'number',
      key: 'number',
    },
    {
      title: 'Фамилия',
      dataIndex: 'surname',
      key: 'surname',
      editable: true,
    },
    {
      title: 'Имя',
      dataIndex: 'firstName',
      key: 'firstName',
      editable: true,
    },
    {
      title: 'Отчество',
      dataIndex: 'lastName',
      key: 'lastName',
      editable: true,
    },
    {
      title: 'E-mail',
      dataIndex: 'email',
      key: 'email',
      editable: true,
    },
    {
      title: 'Должность',
      dataIndex: 'position',
      key: 'position',
      editable: true,
    },
    {
      title: 'Отдел(группа)',
      dataIndex: 'department',
      key: 'department',
      editable: true,
    },
    {
      title: 'Операции',
      dataIndex: 'operation',
      render: (_, record) => {
        const editable = isEditing(record);
        return editable ? (
          <span>
            <Typography.Link
              onClick={() => cancel()}
              style={{
                marginRight: 8,
              }}
            >
              Отмена
            </Typography.Link>
            <Popconfirm title="Подтвердите изменение?" onConfirm={() => save(record.key)}>
              <Typography.Link>
                Сохранить
              </Typography.Link>
            </Popconfirm>
          </span>
        ) : (
          <>
            <Typography.Link disabled={editingKey !== ''} onClick={() => edit(record)}>
              Редактировать
            </Typography.Link> &nbsp;
            <Popconfirm title="Подтвердите удаление?" onConfirm={() => handleDelete(record.key)}>
              <Typography.Link disabled={editingKey !== ''} >
                Удалить
              </Typography.Link>
            </Popconfirm>
          </>
        );
      },
    },
  ];

  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  };

  // запрос к бекенду для добавления нового user
  const onFinish = (values) => {
    apiUsers.createUser(values)
      .then(res => {
        if (res.success === true) {
          getUsers();
        }
      })
  };

  // передаем значение из таблицы в input для редактирования и сохраняем key выбранной строки
  const edit = (record) => {
    form.setFieldsValue({
      name: '',
      ...record,
    });
    setEditingKey(record.key);
  };

  // сохраняем новые данные в таблицу и делаем запрос на бекенд для внесения изменений в БД
  const save = async (key) => {
    try {
      const row = await form.validateFields();
      const newData = [...users];
      const index = newData.findIndex((item) => key === item.key);
      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, {
          ...item,
          ...row,
        });
        setUsers(newData);
        setEditingKey('');
        api.patchDepartment(newData[index]);
      } else {
        newData.push(row);
        setUsers(newData);
        setEditingKey('');
      }
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
    }
  };

  // отменяем редактирования и сбрасывает key выбранной строки
  const cancel = () => {
    setEditingKey('');
  };

  // убираем удаленную строку и делаем запрос к бекенду для удаления выбранной строки
  const handleDelete = (key) => {
    const newData = users.filter((item) => item.key !== key);
    const deleteData = users.filter((item) => item.key === key);
    setUsers(newData);
    apiUsers.deleteUsers(deleteData)
      .then(res => {
        getUsers();
      })
  };

  const getDepartmentsAll = () => {
    api.getDepartmentsAll()
      .then(res => {
        setDepartments(res)
      })
  }

  const getRegionsAll = () => {
    api.getRegionsAll()
      .then(res => {
        setRegions(res)
      })
  }

  const getStoragesAll = () => {
    api.getStoragesAll()
      .then(res => {
        setStorages(res)
      })
  }

  const getUsers = () => {
    apiUsers.getUsers()
      .then(res => {
        const formattedUsers = res.map((item, n) => {
          return {
            id: item.id,
            key: `${uuidv4()}`,
            number: n+1,
            surname: item.surname,
            firstName: item.firstName,
            lastName: item.lastName,
            email: item.email,
            position: item.position,
            department: item?.department?.nameDepartment,
          }
        })
        setUsers(formattedUsers);
      })
      .catch((err) => console.log(err));
  }

  // eslint-disable-next-line no-undef
  const userAuth = useContext(TextContext);
  console.log('userAuth', userAuth);

  useEffect(() => {
    getDepartmentsAll();
    getRegionsAll();
    getStoragesAll();
    getUsers();
  }, [])

  return (
    <>
      <Divider orientation="left">Пользователи</Divider>
      <Form
        form={formInput}
        name="createUser"
        labelCol={{
          span: 6,
        }}
        wrapperCol={{
          span: 14,
        }}
        style={{
          maxWidth: 600,
        }}
        initialValues={{
          remember: true,
        }}
        autoComplete='off'
        onFinishFailed={onFinishFailed}
        onFinish={onFinish}
      >
        <Form.Item
          label="Фамилия"
          name='surname'
          rules={[{ required: true, message: 'Введите фамилию' }]}
        >
          <Input placeholder='Фамилия' />
        </Form.Item>

        <Form.Item
          label="Имя"
          name="firstName"
          rules={[{ required: true, message: 'Введите имя пользователя' }]}
        >
          <Input placeholder='Имя' />
        </Form.Item>

        <Form.Item
          label="Отчество"
          name='lastName'
          rules={[{ required: true, message: 'Введите отчество' }]}
        >
          <Input placeholder='Отчество' />
        </Form.Item>

        <Form.Item
          label="E-mail"
          name='email'
          rules={[{ required: true, message: 'Введите e-mail' }]}
        >
          <Input placeholder='E-mail' />
        </Form.Item>

        <Form.Item
          label="Должность"
          name='position'
          rules={[{ required: true, message: 'Введите должность' }]}
        >
          <Input placeholder='Должность' />
        </Form.Item>

        <Form.Item
          name="department"
          label="Отдел(группа)"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select
            placeholder="Выберите отдел(группу) в которой числиться пользователь"
            allowClear
          >
            {
              departments.map((item, index) => (
                <Option key={index} value={`${item?.id}`}>{item?.nameDepartment}</Option>
              ))
            }
          </Select>
        </Form.Item>

        <Form.Item
          name="storages"
          label="Склад"
        >
          <Select
            placeholder="Выберите склад на котором работает работник"
            allowClear
          >
            {
              storages.map((item, index) => (
                <Option key={index} value={`${item?.nameStorage}`}>{item?.nameStorage}</Option>
              ))
            }
          </Select>
        </Form.Item>

        <Form.Item
          name="regions"
          label="Участок"
        >
          <Select
            placeholder="Выберите регион на котором работает работник"
            allowClear
          >
            {
              regions.map((item, index) => (
                <Option key={index} value={`${item?.nameRegion}`}>{item?.nameRegion}</Option>
              ))
            }
          </Select>
        </Form.Item>

        <Form.Item
          label="Логин"
          name='username'
          rules={[{ required: true, message: 'Введите логин' }]}
        >
          <Input placeholder='Логин' />
        </Form.Item>

        <Form.Item
          label="Пароль"
          name="password"
          rules={[{ required: true, message: 'Введите пароль' }]}
        >
          <Input.Password placeholder='Password' />
        </Form.Item>

        <Form.Item wrapperCol={{
          offset: 6,
          span: 14,
        }}>
          <SubmitButton form={formInput} />
        </Form.Item>
      </Form>
      <TableDirectories
        dataSource={users}
        columns={columns}
        editableCell={EditableCell}
        cancel={cancel}
        form={form}
      />
    </>
  )
}

export default Users;