import { Divider, Form, Input } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';


const Order = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [dataActivities, setDataActivities] = useState([]); //объекты

  // вывод ошибок в консоль в случае пустых input,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  // запрос к бекенду для добавления нового объекта
  const onFinish = useCallback((values) => {
    api.createActivitie(values)
      .then(res => {
        getActivities();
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

  useEffect(() => {
    getActivities();
  }, [])

  return (
    <>
      <Divider orientation="left">Создание распоряжения</Divider>
      <Form
        form={form}
        name="createOrder"
        labelCol={{
          span: 40,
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
          label="Распоряжение"
          name='order'
          rules={[{ required: true, message: 'Введите номер распоряжения' }]}
        >
          <Input placeholder='Объекты'></Input>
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

export default Order;