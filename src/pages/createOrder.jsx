import { UploadOutlined } from '@ant-design/icons';
import { Divider, Form, Input, Button, Select, Space, Popconfirm, Table, Typography, Upload } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories'
import React, { useContext, useRef, useCallback, useEffect, useState } from 'react';
import {
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { v4 as uuidv4 } from 'uuid';

const { Option } = Select;
const { Text } = Typography;
// const EditableContext = React.createContext(null);

// const EditableRow = ({ index, ...props }) => {
//   const [form] = Form.useForm();
//   return (
//     <Form form={form} component={false}>
//       <EditableContext.Provider value={form}>
//         <tr {...props} />
//       </EditableContext.Provider>
//     </Form>
//   );
// };

// const EditableCell = ({
//   title,
//   editable,
//   children,
//   dataIndex,
//   record,
//   handleSave,
//   ...restProps
// }) => {
//   const [editing, setEditing] = useState(false);
//   const inputRef = useRef(null);
//   const form = useContext(EditableContext);
//   useEffect(() => {
//     if (editing) {
//       inputRef.current.focus();
//     }
//   }, [editing]);
//   const toggleEdit = () => {
//     setEditing(!editing);
//     form.setFieldsValue({
//       [dataIndex]: record[dataIndex],
//     });
//   };
//   const save = async () => {
//     try {
//       const values = await form.validateFields();
//       toggleEdit();
//       handleSave({
//         ...record,
//         ...values,
//       });
//     } catch (errInfo) {
//       console.log('Save failed:', errInfo);
//     }
//   };
//   let childNode = children;
//   if (editable) {
//     childNode = editing ? (
//       <Form.Item
//         style={{
//           margin: 0,
//           Width: 600,
//         }}
//         name={dataIndex}
//         rules={[
//           {
//             required: true,
//             message: `${title} is required.`,
//           },
//         ]}
//       >
//         {/* <Input ref={inputRef} onPressEnter={save} onBlur={save} /> */}
//         <Select
//             placeholder="Выберите отдел(группу) в которой числиться пользователь"
//             allowClear
//             ref={inputRef}
//           >
//              <Option key={1} value='{`${item?.id}`}'>'item?.nameDepartment'</Option>
//              <Option key={2} value='{`${item?.id}`}'>'item?.nameDepartment'</Option>
//             {/* {
//               departments.map((item, index) => (
//                 <Option key={index} value={`${item?.id}`}>{item?.nameDepartment}</Option>
//               ))
//             } */}
//           </Select>
//       </Form.Item>
//     ) : (
//       <div
//         className="editable-cell-value-wrap"
//         style={{
//           paddingRight: 24,
//         }}
//         onClick={toggleEdit}
//       >
//         {children}
//       </div>
//     );
//   }
//   return <td {...restProps}>{childNode}</td>;
// };

const CreateOrder = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  // const [formNewString] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии новой строки
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады
  // const [test, setTest] = useState([]); //test
  const [count, setCount] = useState(2);
  const [dataSource, setDataSource] = useState([
    {
      key: `${uuidv4()}`,
      codeMTR:
        <Form.Item
          // name="codeMTR"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input size="small"/>
        </Form.Item>,

      numberPartMTR:
        <Form.Item
          name="numberPartMTR"
          // rules={[
          //   {
          //     required: true,
          //   },
          // ]}
        >
         <Input size="small"/>
        </Form.Item>,
      nameMTR:
        <Form.Item
          name="nameMTR"
          // rules={[
          //   {
          //     required: true,
          //   },
          // ]}
        >
         <Input size="small"/>
        </Form.Item>,
      nameActivity:
        <Form.Item
          name="nameActivity"
          // rules={[
          //   {
          //     required: true,
          //   },
          // ]}
        >
              <Select
      defaultValue="lucy"
      // style={{ width: 280 }}
      size="small"
      options={[
        { value: 'jack', label: 'Jack' },
        { value: 'lucy', label: 'Lucy' },
        { value: 'Yiminghe', label: 'yiminghe' },
        { value: 'disabled', label: 'Disabled', disabled: true },
      ]}
    />
        </Form.Item>,
      inventoryNumber:
        <Form.Item
          name="inventoryNumber"
          // rules={[
          //   {
          //     required: true,
          //   },
          // ]}
        >
         <Input size="small"/>
        </Form.Item>,
      nameDimension:
        <Form.Item
          name="nameDimension"
          // rules={[
          //   {
          //     required: true,
          //   },
          // ]}
        >
          <Select
            allowClear
            size="small"
          >
            <Option key='1' value='123'>123</Option>
            <Option key='2' value='1235'>1235</Option>
          </Select>
        </Form.Item>,
      amountMTR:
        <Form.Item
          name="amountMTR"
          // rules={[
          //   {
          //     required: true,
          //   },
          // ]}
        >
         <Input size="small"/>
        </Form.Item>,
      nameFilial:
        <Form.Item
          name="nameFilial"
          // rules={[
          //   {
          //     required: true,
          //   },
          // ]}
        >
          <Select
            allowClear
            size="small"
          >
            <Option key='1' value='123'>123</Option>
            <Option key='2' value='1235'>1235</Option>
          </Select>
        </Form.Item>,
      nameDelivery:
        <Form.Item
          name="nameDelivery"
          // rules={[
          //   {
          //     required: true,
          //   },
          // ]}
        >
          <Select
            allowClear
            size="small"
          >
            <Option key='1' value='123'>123</Option>
            <Option key='2' value='1235'>1235</Option>
          </Select>
        </Form.Item>,
      note:
        <Form.Item
          name="department"
        >
         <Input size="small"/>
        </Form.Item>,
      address: 'London, Park Lane no. 1',
    },
  ]);

  const handleDelete = (key) => {
    const newData = dataSource.filter((item) => item.key !== key);
    setDataSource(newData);
  };

  const defaultColumns = [
    {
      title: '№ п/п',
      dataIndex: 'number',
      width: 40,
      render: (text) => <a>{text}</a>,
    },
    {
      title: 'Код МТР',
      dataIndex: 'codeMTR',
      width: 200,
      render: (text) => <a>{text}</a>,
    },
    {
      title: 'Номер партии',
      dataIndex: 'numberPartMTR',
      width: 100,
    },
    {
      title: 'Наименование МТР',
      dataIndex: 'nameMTR',
      width: 100,
    },
    {
      title: 'Объект',
      dataIndex: 'nameActivity',
      width: 250,
    },
    {
      title: 'Инвентарный номер объекта',
      dataIndex: 'inventoryNumber',
      width: 100,
    },
    {
      title: 'Единицы измерения',
      dataIndex: 'nameDimension',
      width: 100,
    },
    {
      title: 'Количество',
      dataIndex: 'amountMTR',
      width: 100,
    },
    {
      title: 'Филиал',
      dataIndex: 'nameFilial',
      width: 100,
    },
    {
      title: 'Режим Доставки МТР, условия транспортировки',
      dataIndex: 'nameDelivery',
      width: 200,
    },
    {
      title: 'Примечание',
      dataIndex: 'note',
      width: 150,
    },
    {
      title: 'operation',
      dataIndex: 'operation',
      fixed: 'right',
      width: 100,
      render: (_, record) =>
        dataSource.length >= 1 ? (
          <Popconfirm title="Sure to delete?" onConfirm={() => handleDelete(record.key)}>
            <a><DeleteOutlined /></a>
          </Popconfirm>
        ) : null,
    },
  ];

  const handleAdd = () => {
    const newData = {
      key: `${count}`,
      codeMTR:
        <Form.Item
          // name= "codeMTR"
          rules={[
            {
              required: true,
            },
          ]}
        >
         <Input size="small"/>
        </Form.Item>,

      numberPartMTR:
        <Form.Item
          name="numberPartMTR"
        // rules={[
        //   {
        //     required: true,
        //   },
        // ]}
        >
         <Input size="small"/>
        </Form.Item>,
      nameMTR:
        <Form.Item
          name="nameMTR"
        // rules={[
        //   {
        //     required: true,
        //   },
        // ]}
        >
         <Input size="small"/>
        </Form.Item>,
      nameActivity:
        <Form.Item
          name="nameActivity"
        // rules={[
        //   {
        //     required: true,
        //   },
        // ]}
        >
          <Select
            allowClear
            size="small"
          >
            <Option key='1' value='123'>123</Option>
            <Option key='2' value='1235'>1235</Option>
          </Select>
        </Form.Item>,
      inventoryNumber:
        <Form.Item
          name="inventoryNumber"
        // rules={[
        //   {
        //     required: true,
        //   },
        // ]}
        >
         <Input size="small"/>
        </Form.Item>,
      nameDimension:
        <Form.Item
          name="nameDimension"
        // rules={[
        //   {
        //     required: true,
        //   },
        // ]}
        >
          <Select
            allowClear
            size="small"
          >
            <Option key='1' value='123'>123</Option>
            <Option key='2' value='1235'>1235</Option>
          </Select>
        </Form.Item>,
      amountMTR:
        <Form.Item
          name="amountMTR"
        // rules={[
        //   {
        //     required: true,
        //   },
        // ]}
        >
         <Input size="small"/>
        </Form.Item>,
      nameFilial:
        <Form.Item
          name="nameFilial"
        // rules={[
        //   {
        //     required: true,
        //   },
        // ]}
        >
          <Select
            allowClear
            size="small"
          >
            <Option key='1' value='123'>123</Option>
            <Option key='2' value='1235'>1235</Option>
          </Select>
        </Form.Item>,
      nameDelivery:
        <Form.Item
          name="nameDelivery"
        // rules={[
        //   {
        //     required: true,
        //   },
        // ]}
        >
          <Select
            allowClear
            size="small"
          >
            <Option key='1' value='123'>123</Option>
            <Option key='2' value='1235'>1235</Option>
          </Select>
        </Form.Item>,
      note:
        <Form.Item
          name="department"
        >
         <Input size="small"/>
        </Form.Item>,
      address: 'London, Park Lane no. 1',
    };
    console.log('newData', newData);
    setDataSource([...dataSource, newData]);
    setCount(count + 1);
  };

  const handleSave = (row) => {
    const newData = [...dataSource];
    const index = newData.findIndex((item) => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    setDataSource(newData);
  };

  // const components = {
  //   body: {
  //     row: EditableRow,
  //     // cell: EditableCell,
  //   },
  // };

  const columns = defaultColumns.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: col.title,
        handleSave,
      }),
    };
  });

  // const createTable = () => {
  //   const table = [];
  //   for (let i = 0; i <= 10; i++) {
  //     table.push({
  //       key: `${i}`,
  //       number: 'John Brown',
  //       codeMTR: 32,
  //       numberPartMTR: 'New York No.',
  //       nameMTR: 'New York No. 1 Lake Park',
  //       nameActivity: 'nameActivity',
  //       numberActivity: 'numberActivity',
  //       nameDimension: 'nameDimension',
  //       amountMTR: 'amountMTR',
  //       nameFilial: 'nameFilial',
  //       nameDelivery: 'nameDelivery',
  //       note: 'note',
  //     });
  //   }
  //   setTest(table)
  // }

  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
    }
  };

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
            number: n + 1,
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
    // createTable();
  }, [])

  return (
    <>
      <Divider orientation="left">
        <Text>Распоряжение от </Text>
        <Text type="success">createDate № 123 </Text>
        <Text> в </Text>
        <Text type="success">regions</Text>
        <Text> со </Text>
        <Text type="success">storage</Text>
      </Divider>
      <Form
        form={form}
        name="createOrder"
        autoComplete='off'
        onFinishFailed={onFinishFailed}
        onFinish={onFinish}
        size='small'
      >
        <Button
          onClick={handleAdd}
          type="primary"
          style={{
            marginBottom: 16,
          }}
        >
          Добавить строку
        </Button>
        <Table
          // components={components}
          bordered
          rowSelection={rowSelection}
          columns={columns}
          dataSource={dataSource}
          size="small"
          scroll={{
            x: '100vh',
          }}
        />
        <Form.Item wrapperCol={{
          offset: 1,
        }}>
          <Space>
            <Button type="primary">Сохранить</Button>
            <Upload>
              <Button icon={<UploadOutlined />}>Импорт из Excel</Button>
            </Upload>
          </Space>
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

export default CreateOrder;