
import { Divider, Form, Input, Select } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories';
import { apiUsers } from '../utils/ApiUsers';
import { useEffect, useState } from 'react';

const { Option } = Select;

const Users = () => {
  const [form] = Form.useForm();
  const [departments, setDepartments] = useState([]); //филиалы
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады

  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  const onFinish = (values) => {
    console.log('values', values);
    apiUsers.registerUser(values)
    .then(res => {
      if(res.success === true) {
        console.log(res);
      }
    })
  };

  const getDepartmentsAll = () => {
    api.getDepartmentsAll()
      .then(res => {
        console.log('res', res);
        setDepartments(res)
      })
  }

  const getRegionsAll = () => {
    api.getRegionsAll()
      .then(res => {
        console.log('res', res);
        setRegions(res)
      })
  }

  const getStoragesAll = () => {
    api.getStoragesAll()
      .then(res => {
        console.log('res', res);
        setStorages(res)
      })
  }

  useEffect(() => {
    getDepartmentsAll();
    getRegionsAll();
    getStoragesAll();
  }, [])

  return (
    <>
      <Divider orientation="left">Пользователи</Divider>
      <Form
        form={form}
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
          <Input placeholder='Имя'/>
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
          name="departments"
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
                <Option key={index} value={`${item?.nameDepartment}`}>{item?.nameDepartment}</Option>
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
          <SubmitButton form={form} />
        </Form.Item>
      </Form>
    </>
  )
}

export default Users;