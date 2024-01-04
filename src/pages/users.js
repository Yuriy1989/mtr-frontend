
import { Divider, Form, Input } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/Api';
import { useEffect } from 'react';

const Users = () => {
  const [form] = Form.useForm();

  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  const onFinish = (values) => {
    api.registerUser(values)
    .then(res => {
      console.log(res);
    })
    // console.log('Success:', values);
  };

  // const getTest = () => {
  //   api.setUser()
  //     .then(res => {
  //       console.log(res);
  //     })
  // }

  // useEffect(() => {
  //   getTest();
  // }, []);

  return (
    <>
      <Divider orientation="left">Пользователи</Divider>
      <Form
        form={form}
        name="createUser"
        labelCol={{
          span: 4,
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
          label="Логин"
          name='username'
          rules={[{ required: true, message: 'Введите логин' }]}
        >
          <Input placeholder='Логин' />
        </Form.Item>

        <Form.Item
          label="E-mail"
          name='email'
          rules={[{ required: true, message: 'Введите e-mail' }]}
        >
          <Input placeholder='E-mail' />
        </Form.Item>

        <Form.Item
          label="Пароль"
          name="password"
          rules={[{ required: true, message: 'Введита пароль' }]}
        >
          <Input.Password placeholder='Password' />
        </Form.Item>

        <Form.Item wrapperCol={{
          offset: 4,
          span: 14,
        }}>
          <SubmitButton form={form} />
        </Form.Item>
      </Form>
    </>
  )
}

export default Users;