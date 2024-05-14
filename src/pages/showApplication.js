import { Button, DatePicker, Divider, Form, Space, Table } from 'antd';
import { v4 as uuidv4 } from 'uuid';
import { api as apiApplication } from '../utils/ApiApplications'
import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

const ShowApplications = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [applications, setApplications] = useState([]); //распоряжения
  const navigate = useNavigate();

  const columns = [
    {
      title: '№',
      dataIndex: 'number',
      key: 'number',
    },
    {
      title: 'Движение МТР',
      dataIndex: 'numberApplication',
      key: 'numberApplication',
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
        <>
          <Space size="middle">
          <Button onClick={() => handleCreateApplication(record.IdApplication, record.idOrder)}>
          Просмотр движение МТР
        </Button>
          <Link to={{
            pathname:`/application/${record.IdApplication}`,
            state: { fromDashboard: true }
            }}>Просмотр</Link>
          <NavLink to={`/application/${record.IdApplication}`}>Удалить</NavLink>
        </Space>
        </>
      ),
    },
  ];

  function handleCreateApplication (IdApplication, idOrder) {
    navigate(`/application/${IdApplication}`, { state: { key: `${idOrder}` }});
  }

  // вывод ошибок в консоль в случае пустых input ,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  // запрос к бекенду для создания нового распоряжения
  const onFinish = useCallback((values) => {
    apiApplication.createApplication(values)
      .then(res => {
        // navigate('/createOrder');
        // getActivities();
      })
  }, []);

  // запрос на бекенд для выгрузки всех движений МТР
  const getApplications = () => {
    apiApplication.getApplications()
      .then(res => {
        console.log('res', res);
        const formattedApplications = res.map((item, index) => {
          var date = new Date(item.createdAt);
          return {
            number: index + 1,
            id: item.id,
            IdApplication: item.id,
            key: uuidv4(),
            idOrder: item.order.id,
            numberApplication: `Распоряжение от ${date.toLocaleDateString()} № ${item.order.id}`,
            author: `${item.user.firstName} ${item.user.lastName} ${item.user.surname}`,
          }
        })
        setApplications(formattedApplications)
        console.log('formattedApplications', formattedApplications);
      })
      .catch((err) => console.log(err));
  }

  useEffect(() => {
    getApplications();
  }, [])

  return (
    <>
      <Divider orientation="left">Движения МТР</Divider>
      <Form
        form={form}
        name="createOrder"
        labelCol={{
          span: 8,
        }}
        wrapperCol={{
          span: 14,
        }}
        initialValues={{
          remember: true,
        }}
        autoComplete='off'
        onFinishFailed={onFinishFailed}
        onFinish={onFinish}
      >

        <Table columns={columns} dataSource={applications} />;

      </Form>
    </>
  )
}

export default ShowApplications;