import { Divider, Form, Select } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories'
import { api as apiOrder } from '../utils/ApiOrders'
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createOrder, increment, decrement } from '../services/store/slices/orderSlice';

const { Option } = Select;

const Order = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const count = useSelector((state) => state.orders.value);

  // вывод ошибок в консоль в случае пустых input,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  // запрос к бекенду для создания нового распоряжения
  const onFinish = useCallback((values) => {
    apiOrder.getOrders()
      .then(res => {
        //запрос на проверку номера распоряжения, для исключения дублей
        console.log('getOrders',res);
      })
      .then(res => {
        apiOrder.createOrder(values)
        .then(res => {
          console.log('res', res);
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

  useEffect(() => {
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
        <Form.Item
          name="regions"
          label="Прошу отгрузить в адрес"
          rules={[{ required: true, message: 'Выберите участок для отгрузки' }]}
        >
          <Select
            placeholder="Выберите участок для отгрузки"
            allowClear
          >
            {
              regions.map((item, index) => (
                <Option key={index} value={`${item?.id}`}>{item?.nameRegion}</Option>
              ))
            }
          </Select>
        </Form.Item>

        <Form.Item
          name="storage"
          label="Со склада"
          rules={[{ required: true, message: 'Выберите с какого склад' }]}
        >
          <Select
            placeholder="Выберите с какого склад"
            allowClear
          >
            {
              storages.map((item, index) => (
                <Option key={index} value={`${item?.id}`}>{item?.nameStorage}</Option>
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

      <div>
        <button
          aria-label="Increment value"
          onClick={() => dispatch(increment())}
        >
          Increment
        </button>
        <span>{count}</span>
        <button
          aria-label="Decrement value"
          onClick={() => dispatch(decrement())}
        >
          Decrement
        </button>
      </div>


    </>
  )
}

export default Order;