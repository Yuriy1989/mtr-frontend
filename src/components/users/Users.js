
import { useState } from 'react';
import { Button, Form, Input, Radio } from 'antd';

const Users = () => {
    const [form] = Form.useForm();

    return (
        <Form
        labelCol={{
            span: 4,
          }}
          wrapperCol={{
            span: 14,
          }}
        layout="horizontal"
        form={form}
        style={{
          maxWidth: 600,
        }}
      >
        <Form.Item label="Имя">
          <Input placeholder="Имя" />
        </Form.Item>
        <Form.Item label="Фамилия">
          <Input placeholder="Фамилия" />
        </Form.Item>
        <Form.Item>
          <Button type="primary">Сохранить</Button>
        </Form.Item>
      </Form>
    )
}

export default Users;