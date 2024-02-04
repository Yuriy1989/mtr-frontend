import { Divider, Form, Input, Select } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories'
import { api as apiOrder } from '../utils/ApiOrders'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom';

const { Option } = Select;

const Order = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады
  const navigate = useNavigate();

  // вывод ошибок в консоль в случае пустых input,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  // запрос к бекенду для создания нового распоряжения
  const onFinish = useCallback((values) => {
    apiOrder.getOrders()
      .then(res => {
        console.log('getOrders',res);
      })
      .then(res => {
        apiOrder.createOrder(values)
        .then(res => {
          // navigate('/createOrder');
          // getActivities();
        })
      })
  }, []);

  // запрос на бекенд для выгрузки всех режимов доставки из БД
  const getActivities = () => {
    api.getActivitiesAll()
      .then(res => {
        const formattedActivities = res.map((item, n) => {
          return {
            id: item.id,
            name: item.nameActivity,
            number: n+1,
            key: `${uuidv4()}`,
          }
        })
        setDataActivities(formattedActivities);
      })
      .catch((err) => console.log(err));
  }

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

  useEffect(() => {
    getActivities();
    getRegionsAll();
    getStoragesAll();
  }, [])

  return (
    <>
      <Divider orientation="left">Создание распоряжения</Divider>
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
{/*
        <Form.Item
          label="Распоряжение"
          name='order'
          rules={[{ required: true, message: 'Введите номер распоряжения' }]}
        >
          <Input placeholder='№ распоряжения'></Input>
        </Form.Item>

        <Form.Item
          label="От"
          name='createDate'
          rules={[{ required: true, message: '' }]}
        >
          <Input></Input>
        </Form.Item> */}

        <Form.Item
          name="regions"
          label="Прошу отгрузить в адрес"
        >
          <Select
            placeholder="Выберите участок для отгрузки"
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
          name="storage"
          label="Со склада"
        >
          <Select
            placeholder="Выберите с какого склад"
            allowClear
          >
            {
              storages.map((item, index) => (
                <Option key={index} value={`${item?.nameStorage}`}>{item?.nameStorage}</Option>
              ))
            }
          </Select>
        </Form.Item>

        <Form.Item wrapperCol={{
          offset: 8,
          span: 14,
        }}>
          <SubmitButton form={form} />
        </Form.Item>

      </Form>
    </>
  )
}

export default Order;