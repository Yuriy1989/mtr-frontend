import { Divider, Form, Input, Select, Space, Table, Tag } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories'
import { api as apiOrder } from '../utils/ApiOrders'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom';

const { Option } = Select;

const ShowOrders = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [orders, setOrders] = useState([]); //распоряжения
  const navigate = useNavigate();

  const columns = [
    {
      title: '№',
      dataIndex: 'number',
      key: 'number',
      render: (text) => <a>{text}</a>,
    },
    {
      title: 'Распоряжение',
      dataIndex: 'order',
      key: 'order',
    },
    {
      title: 'Исполнитель',
      dataIndex: 'author',
      key: 'author',
    },
    {
      title: 'Статус',
      key: 'status',
      dataIndex: 'status',
      render: (_, { tags }) => (
        <>
          {tags.map((tag) => {
            let color = tag.length > 5 ? 'geekblue' : 'green';
            if (tag === 'loser') {
              color = 'volcano';
            }
            return (
              <Tag color={color} key={tag}>
                {tag.toUpperCase()}
              </Tag>
            );
          })}
        </>
      ),
    },
    {
      title: 'Операции',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <a>Invite {record.name}</a>
          <a>Delete</a>
        </Space>
      ),
    },
  ];

  // вывод ошибок в консоль в случае пустых input,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  // запрос к бекенду для создания нового распоряжения
  const onFinish = useCallback((values) => {
    apiOrder.createOrder(values)
      .then(res => {
        // navigate('/createOrder');
        // getActivities();
      })
  }, []);

  // запрос на бекенд для выгрузки всех распоряжений
  const getOrders = () => {
    apiOrder.getOrders()
      .then(res => {
        const formattedOrders = res.map((item, m) => {
          return {
            id: item.id,
            numberOrder: item.numberOrder,
          }
        })
        setOrders(formattedOrders)
      })
      .catch((err) => console.log(err));
  }

  useEffect(() => {
    getOrders();
  }, [])

  return (
    <>
      <Divider orientation="left">Распоряжения</Divider>
      <Form
        form={form}
        name="createOrder"
        labelCol={{
          span: 8,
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

        <Table columns={columns} dataSource={orders} />;

      </Form>
    </>
  )
}

export default ShowOrders;