import { Divider, Button, Form, Select, Space, Table } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories'
import { api as apiOrder } from '../utils/ApiOrders'
import { v4 as uuidv4 } from 'uuid';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';
import { createOrder, increment, decrement } from '../services/store/slices/orderSlice';

const { Option } = Select;

const Zapiska = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии служебной записки
  const [orders, setOrders] = useState([]); //распоряжения
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const count = useSelector((state) => state.orders.value);

  const columns = [
    {
      title: '№',
      dataIndex: 'number',
      key: 'number',
    },
    {
      title: 'Служебная записка',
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

  // вывод ошибок в консоль в случае пустых input,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  // запрос к бекенду для создания новой служебной записки
  const onFinish = useCallback((values) => {
    apiOrder.getOrders()
      .then(res => {
        //запрос на проверку номера новой служебной записки, для исключения дублей
      })
      .then(res => {
        apiOrder.createOrder(values)
        .then(res => {
          dispatch(createOrder(res));
          navigate(`/order/${res.id}`);
          // getActivities();
        })
      })
  }, []);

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

  const handleCreateZapiska = () => {
    console.log('create zapiska');
    navigate('/createZapiska')
  }

  useEffect(() => {
    getRegionsAll();
    getStoragesAll();
  }, [])

  return (
    <>
      <Divider orientation="left">Служебные записки</Divider>
      <Button type="primary" onClick={handleCreateZapiska}>
        Создать
      </Button>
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

export default Zapiska;