import { Button, Form, Input, Alert } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../services/store/slices/userSlice';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector(s => s.users);
  const [localError, setLocalError] = useState(null);

  const from = location.state?.from?.pathname || "/";
  console.log("Login", "from", from, "location.state:", location.state);

  const handleClick = async (values) => {
    setLocalError(null);

    try {
      await dispatch(login({
        username: values.username, // <-- бек ждёт username
        password: values.password,
      })).unwrap();
      console.log("Login success, redirecting to:", from);
      navigate(from, { replace: true }); // <-- ключевая строчка
    } catch (e) {
      setLocalError(e || 'Неверные учётные данные');
    }
  };

  return (
    <div style={{ height:'100vh', display:'flex', justifyContent:'center', alignItems:'center' }}>
      <Form
        name="basic"
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
        style={{ maxWidth: 600, width: '100%' }}
        onFinish={handleClick}
        autoComplete="off"
      >
        <Form.Item
          label="Имя пользователя"
          name="username"
          rules={[{ required: true, message: "Введите имя пользователя!" }]}
        >
          <Input />
        </Form.Item>

        <Form.Item
          label="Пароль"
          name="password"
          rules={[{ required: true, message: "Введите пароль!" }]}
        >
          <Input.Password />
        </Form.Item>

        {(localError || error) && (
          <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
            <Alert type="error" showIcon message={localError || error} />
          </Form.Item>
        )}

        <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
          <Button type="primary" htmlType="submit" loading={loading}>
            Вход
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default Login;
