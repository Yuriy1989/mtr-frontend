import { Divider, Form, Input, Layout, Table, InputNumber, Typography, Popconfirm } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/Api'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import TableDirectories from '../components/dataTable/DataTable';

const Departments = () => {
  const [formNameDepartment] = Form.useForm();
  const [form] = Form.useForm();
  const [dataDepartments, setDataDepartments] = useState([]);
  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  const onFinish = useCallback((values) => {
    api.createDepartment(values)
      .then(res => {
        getDepartmentsTest();
      })
  }, []);

  // const [data, setData] = useState(dataDepartments);
  const [editingKey, setEditingKey] = useState('');
  const isEditing = (record) => record.key === editingKey;

  const edit = (record) => {
    form.setFieldsValue({
      name: '',
      ...record,
    });
    setEditingKey(record.key);
  };

  const cancel = () => {
    setEditingKey('');
  };

  const save = async (key) => {
    try {
      const row = await form.validateFields();
      const newData = [...dataDepartments];
      const index = newData.findIndex((item) => key === item.key);
      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, {
          ...item,
          ...row,
        });
        console.log('item', item);
        console.log('row', row);
        console.log('newData[index]', newData[index]);
        setDataDepartments(newData);
        setEditingKey('');
        api.patchDepartment(newData[index]);
      } else {
        newData.push(row);
        setDataDepartments(newData);
        setEditingKey('');
      }
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
    }
  };

  const columns = [
    {
      title: '#',
      dataIndex: 'number',
      key: 'number',
    },
    {
      title: 'Название отдела',
      dataIndex: 'name',
      key: 'name',
      editable: true,
    },
    {
      title: 'операции',
      dataIndex: 'operation',
      render: (_, record) => {
        const editable = isEditing(record);
        return editable ? (
          <span>
            <Typography.Link
              onClick={() => save(record.key)}
              style={{
                marginRight: 8,
              }}
            >
              Сохранить
            </Typography.Link>
            <Popconfirm title="Точно отменить изменения?" onConfirm={cancel}>
              <a>Отмена</a>
            </Popconfirm>
          </span>
        ) : (
          <Typography.Link disabled={editingKey !== ''} onClick={() => edit(record)}>
            Редактировать
          </Typography.Link>
        );
      },
    },
  ];

  const EditableCell = ({
    editing,
    dataIndex,
    title,
    inputType,
    record,
    index,
    children,
    ...restProps
  }) => {
    const inputNode = inputType === 'number' ? <InputNumber /> : <Input />;
    return (
      <td {...restProps}>
        {editing ? (
          <Form.Item
            name={dataIndex}
            style={{
              margin: 0,
            }}
            rules={[
              {
                required: true,
                message: `Please Input ${title}!`,
              },
            ]}
          >
            {inputNode}
          </Form.Item>
        ) : (
          children
        )}
      </td>
    );
  };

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

  const getDepartmentsTest = () => {
    api.getDepartmentsAll()
      .then(res => {
        const formattedDepartments = res.map((item, n) => {
          return {
            id: item.id,
            name: item.nameDepartment,
            number: n+1,
            key: `${uuidv4()}`,
          }
        })
        setDataDepartments(formattedDepartments);
      })
      .catch((err) => console.log(err));
  }

  useEffect(() => {
    getDepartmentsTest();
  }, [])

  return (
    <>
      <Divider orientation="left">Отделы</Divider>
      <Form
        form={formNameDepartment}
        name="createDepartment"
        labelCol={{
          span: 4,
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
          label="Отдел"
          name='nameDepartment'
          rules={[{ required: true, message: 'Введите название отдела' }]}
        >
          <Input placeholder='Название отдела'></Input>
        </Form.Item>

        <Form.Item wrapperCol={{
          offset: 4,
          span: 14,
        }}>
           <SubmitButton form={formNameDepartment} />
        </Form.Item>
      </Form>
      <TableDirectories
        dataSource={dataDepartments}
        columns={mergedColumns}
        editableCell={EditableCell}
        cancel={cancel}
        form={form}
      />
     </>
  )
}

export default Departments;