
import { Button, Form, Input } from 'antd';
import { useEffect, useState } from 'react';


const SubmitButton = ({ form }) => {
  const [submittable, setSubmittable] = useState(false);

  // Watch all values
  const values = Form.useWatch([], form);
  useEffect(() => {
    form
      .validateFields({
        validateOnly: true,
      })
      .then(
        () => {
          setSubmittable(true);
        },
        () => {
          setSubmittable(false);
        },
      );
  }, [values]);
  return (
    <Button type="primary" htmlType="submit" disabled={!submittable}>
      Сохранить
    </Button>
  );
};

const Users = () => {
  const [form] = Form.useForm();

  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  const onFinish = (values) => {
    console.log('Success:', values);
  };

  return (
    <>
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
          name="username"
          rules={[{ required: true, message: 'Введите имя пользователя' }]}
        >
          <Input placeholder='Имя'/>
        </Form.Item>

        <Form.Item
          label="Отчество"
          name='patronymic'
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