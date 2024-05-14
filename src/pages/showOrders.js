import { Divider, Form, Space, Table } from 'antd';
import { v4 as uuidv4 } from 'uuid';
import { api as apiOrder } from '../utils/ApiOrders'
import { useCallback, useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const ShowOrders = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [orders, setOrders] = useState([]); //распоряжения
  const navigate = useNavigate();

  const columns = [
    {
      title: '№',
      dataIndex: 'number',
      key: 'number',
    },
    {
      title: 'Распоряжение',
      dataIndex: 'numberOrder',
      key: 'numberOrder',
    },
    {
      title: 'Исполнитель',
      dataIndex: 'author',
      key: 'author',
    },
    // {
    //   title: 'Статус',
    //   key: 'numberOrder',
    //   dataIndex: 'numberOrder',
    //   render: (_, { tags }) => (
    //     <>
    //       {tags.map((tag) => {
    //         let color = tag.length > 5 ? 'geekblue' : 'green';
    //         if (tag === 'loser') {
    //           color = 'volcano';
    //         }
    //         return (
    //           <Tag color={color} key={tag}>
    //             {tag.toUpperCase()}
    //           </Tag>
    //         );
    //       })}
    //     </>
    //   ),
    // },
    {
      title: 'Операции',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <NavLink to={`/order/${record.idOrder}`}>Просмотр</NavLink>
          <NavLink to={`/order/${record.idOrder}`}>Удалить</NavLink>
          <NavLink to={`/order/${record.idOrder}`}>Распечатать</NavLink>
        </Space>
      ),
    },
  ];

  // вывод ошибок в консоль в случае пустых input ,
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
        console.log('res', res);
        const formattedOrders = res.map((item, index) => {
          var date = new Date(item.createdAt);
          return {
            number: index + 1,
            id: item.id,
            idOrder: item.id,
            key: uuidv4(),
            numberOrder: `от ${date.toLocaleDateString()} № ${item.id}`,
            author: `${item.user.firstName} ${item.user.lastName} ${item.user.surname}`,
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