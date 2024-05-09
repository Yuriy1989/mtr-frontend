import { Button, Divider, Form, Space, Table, Spin } from 'antd';
import { v4 as uuidv4 } from 'uuid';
import { api as apiOrder } from '../utils/ApiOrders';
import { api as apiApplication } from '../utils/ApiApplications';
import { useCallback, useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Application = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [orders, setOrders] = useState([]); //распоряжения
  const [load, setLoad] = useState(false); //загрузка
  const navigate = useNavigate();

  const columns = [
    {
      title: '№',
      dataIndex: 'index',
      key: 'index',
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
          {/* <Button onChange={handleCreateApplication(record.idOrder)}>Сформировать приложение</Button> */}
          {/* <NavLink to={`/application/${record.idOrder}`}>Сформировать приложение</NavLink> */}
          <NavLink to={`/order/${record.idOrder}`}>Просмотр</NavLink>
          <NavLink >
            {({ match }) => (
              <button onClick={() => handleCreateApplication(record.idOrder)}>
                Сформировать приложение
              </button>
            )}
          </NavLink>
        </Space>
      ),
    },
  ];

  const handleCreateApplication = async (id) => {
    console.log('create application', id);
    setLoad(true);
    try {
      const idApplication = await apiApplication.createApplication(id);
      // const idApplication = await Promise.all(promises);

      console.log('idApplication', idApplication);
      setLoad(false);
      // navigate('/application/idApplication');

    } catch (error) {
      console.log(error);
    }
  }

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
            index: index+1,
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
      {load ?
        <Spin spinning={load} fullscreen />
        :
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
              // maxWidth: 600,
            }}
            initialValues={{
              remember: true,
            }}
            autoComplete='off'
            onFinishFailed={onFinishFailed}
            onFinish={onFinish}
          >

            <Table
              columns={columns}
              dataSource={orders}
              rowSelection={
                {
                  type: 'radio',
                  columnWidth: 48,
                }
              } />

          </Form>
        </>
      }
    </>
  )
}

export default Application;