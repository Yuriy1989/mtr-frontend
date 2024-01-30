import { Divider, Form, Input, Typography, Popconfirm } from 'antd';
import SubmitButton from '../components/button/Button';
import EditableCell from '../components/editTableCell/EditTableCell';
import { api } from '../utils/ApiDirectories'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import TableDirectories from '../components/dataTable/DataTable';

const Dimensions = () => {
  const [formNameDimension] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии новой единицы измерения
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при изменении единиц измерений
  const [dataDimensions, setDataDimensions] = useState([]); //единицы измерений
  const [editingKey, setEditingKey] = useState('');
  const isEditing = (record) => record.key === editingKey;

  // вывод ошибок в консоль в случае пустых input,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  // запрос к бекенду для добавления нового региона
  const onFinish = useCallback((values) => {
    api.createDimension(values)
      .then(res => {
        getDimensions();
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
    const newData = dataDimensions.filter((item) => item.key !== key);
    const deleteData = dataDimensions.filter((item) => item.key === key);
    setDataDimensions(newData);
    api.deleteDimension(deleteData)
      .then(res => {
        getDimensions();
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
      const newData = [...dataDimensions];
      const index = newData.findIndex((item) => key === item.key);
      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, {
          ...item,
          ...row,
        });
        setDataDimensions(newData);
        setEditingKey('');
        api.patchDimension(newData[index]);
      } else {
        newData.push(row);
        setDataDimensions(newData);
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
      title: 'Единицы измерения',
      dataIndex: 'nameDimension',
      key: 'nameDimension',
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

  // запрос на бекенд для выгрузки всех регионов из БД
  const getDimensions = () => {
    api.getDimensionsAll()
      .then(res => {
        const formattedDimensions = res.map((item, n) => {
          return {
            id: item.id,
            nameDimension: item.nameDimension,
            number: n+1,
            key: `${uuidv4()}`,
          }
        })
        setDataDimensions(formattedDimensions);
      })
      .catch((err) => console.log(err));
  }

  useEffect(() => {
    getDimensions();
  }, [])

  return (
    <>
      <Divider orientation="left">Единицы измерения</Divider>
      <Form
        form={formNameDimension}
        name="createDimension"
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
          label="Единица измерения"
          name='nameDimension'
          rules={[{ required: true, message: 'Введите название единицы измерения' }]}
        >
          <Input placeholder='Единица измерения'></Input>
        </Form.Item>

        <Form.Item wrapperCol={{
          offset: 4,
          span: 14,
        }}>
           <SubmitButton form={formNameDimension} />
        </Form.Item>
      </Form>
      <TableDirectories
        dataSource={dataDimensions}
        columns={mergedColumns}
        editableCell={EditableCell}
        cancel={cancel}
        form={form}
      />
     </>
  )
}

export default Dimensions;