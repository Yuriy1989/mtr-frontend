import { Divider, Form, Input, Typography, Popconfirm } from 'antd';
import SubmitButton from '../components/button/Button';
import EditableCell from '../components/editTableCell/EditTableCell';
import { api } from '../utils/ApiDirectories'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import TableDirectories from '../components/dataTable/DataTable';

const Activities = () => {
  const [formNameActivitie] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового объекта
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при изменении объекта
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [editingKey, setEditingKey] = useState('');
  const isEditing = (record) => record.key === editingKey;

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
    const newData = dataActivities.filter((item) => item.key !== key);
    const deleteData = dataActivities.filter((item) => item.key === key);
    setDataActivities(newData);
    api.deleteActivitie(deleteData)
      .then(res => {
        getActivities();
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
      const newData = [...dataActivities];
      const index = newData.findIndex((item) => key === item.key);
      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, {
          ...item,
          ...row,
        });
        setDataActivities(newData);
        setEditingKey('');
        api.patchActivitie(newData[index]);
      } else {
        newData.push(row);
        setDataActivities(newData);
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
      title: 'Объекты',
      dataIndex: 'nameActivity',
      key: 'nameActivity',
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

  // запрос на бекенд для выгрузки всех объектов из БД
  const getActivities = () => {
    api.getActivitiesAll()
      .then(res => {
        console.log('resssss', res);
        const formattedActivities = res.map((item, n) => {
          return {
            id: item.id,
            nameActivity: item.nameActivity,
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
      <Divider orientation="left">Объекты</Divider>
      <Form
        form={formNameActivitie}
        name="createActivitie"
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
          label="Объекты"
          name='nameActivity'
          rules={[{ required: true, message: 'Введите название объекта' }]}
        >
          <Input placeholder='Объекты'></Input>
        </Form.Item>

        <Form.Item wrapperCol={{
          offset: 4,
          span: 14,
        }}>
           <SubmitButton form={formNameActivitie} />
        </Form.Item>
      </Form>
      <TableDirectories
        dataSource={dataActivities}
        columns={mergedColumns}
        editableCell={EditableCell}
        cancel={cancel}
        form={form}
      />
     </>
  )
}

export default Activities;