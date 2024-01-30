import { Divider, Form, Input, Typography, Popconfirm } from 'antd';
import SubmitButton from '../components/button/Button';
import EditableCell from '../components/editTableCell/EditTableCell';
import { api } from '../utils/ApiDirectories'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import TableDirectories from '../components/dataTable/DataTable';

const Deliveries = () => {
  const [formNameDeliverie] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового режима доставки
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при изменении режимой доставки
  const [dataDeliveries, setDataDeliveries] = useState([]); //режимы доставки
  const [editingKey, setEditingKey] = useState('');
  const isEditing = (record) => record.key === editingKey;

  // вывод ошибок в консоль в случае пустых input,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  // запрос к бекенду для добавления нового режима доставки
  const onFinish = useCallback((values) => {
    api.createDeliverie(values)
      .then(res => {
        getDeliveries();
      })
  }, []);

  // передаем значение из таблицы в input для редактирования и сохраняем key выбранной строки
  const edit = (record) => {
    form.setFieldsValue({
      name: '',
      ...record,
    });
    setEditingKey(record.key);
  };

   // убираем удаленную строку и делаем запрос к бекенду для удаления выбранной строки
  const handleDelete = (key) => {
    const newData = dataDeliveries.filter((item) => item.key !== key);
    const deleteData = dataDeliveries.filter((item) => item.key === key);
    setDataDeliveries(newData);
    api.deleteDeliverie(deleteData)
      .then(res => {
        getDeliveries();
      })
  };

  // отменяем редактирования и сбрасывает key выбранной строки
  const cancel = () => {
    setEditingKey('');
  };

  // сохраняем новые данные в таблицу и делаем запрос на бекенд для внесения изменений в БД
  const save = async (key) => {
    try {
      const row = await form.validateFields();
      const newData = [...dataDeliveries];
      const index = newData.findIndex((item) => key === item.key);
      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, {
          ...item,
          ...row,
        });
        setDataDeliveries(newData);
        setEditingKey('');
        api.patchDeliverie(newData[index]);
      } else {
        newData.push(row);
        setDataDeliveries(newData);
        setEditingKey('');
      }
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
    }
  };

  //параметры самой таблицы, кол-во колонок, их названия и другое
  const columns = [
    {
      title: '#',
      dataIndex: 'number',
      key: 'number',
    },
    {
      title: 'Режим доставки',
      dataIndex: 'nameDelivery',
      key: 'nameDelivery',
      editable: true,
    },
    {
      title: 'Операции',
      dataIndex: 'operation',
      render: (_, record) => {
        const editable = isEditing(record);
        return editable ? (
          <span>
            <Typography.Link
              onClick={() => cancel()}
              style={{
                marginRight: 8,
              }}
            >
              Отмена
            </Typography.Link>
            <Popconfirm title="Подтвердите изменение?" onConfirm={() => save(record.key)}>
              <Typography.Link>
                Сохранить
              </Typography.Link>
            </Popconfirm>
          </span>
        ) : (
          <>
            <Typography.Link disabled={editingKey !== ''} onClick={() => edit(record)}>
              Редактировать
            </Typography.Link> &nbsp;
            <Popconfirm title="Подтвердите удаление?" onConfirm={() => handleDelete(record.key)}>
              <Typography.Link disabled={editingKey !== ''} >
                Удалить
              </Typography.Link>
            </Popconfirm>
          </>
        );
      },
    },
  ];

  //параметры самой таблицы, с учетом редактирования
  const mergedColumns = columns.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record) => ({
        record,
        inputType: 'text',
        dataIndex: col.dataIndex,
        title: col.title,
        editing: isEditing(record),
      }),
    };
  });

  // запрос на бекенд для выгрузки всех режимов доставки из БД
  const getDeliveries = () => {
    api.getDeliveriesAll()
      .then(res => {
        const formattedDeliveries = res.map((item, n) => {
          return {
            id: item.id,
            nameDelivery: item.nameDelivery,
            number: n+1,
            key: `${uuidv4()}`,
          }
        })
        setDataDeliveries(formattedDeliveries);
      })
      .catch((err) => console.log(err));
  }

  useEffect(() => {
    getDeliveries();
  }, [])

  return (
    <>
      <Divider orientation="left">Режимы доставки</Divider>
      <Form
        form={formNameDeliverie}
        name="createDeliverie"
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
          label="Режимы доставки"
          name='nameDelivery'
          rules={[{ required: true, message: 'Введите название режима доставки' }]}
        >
          <Input placeholder='Режим доставки'></Input>
        </Form.Item>

        <Form.Item wrapperCol={{
          offset: 4,
          span: 14,
        }}>
           <SubmitButton form={formNameDeliverie} />
        </Form.Item>
      </Form>
      <TableDirectories
        dataSource={dataDeliveries}
        columns={mergedColumns}
        editableCell={EditableCell}
        cancel={cancel}
        form={form}
      />
     </>
  )
}

export default Deliveries;