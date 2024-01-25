import { UploadOutlined } from '@ant-design/icons';
import { Divider, Form, Button, Select, Space, Table, Typography, Upload } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const { Option } = Select;
const { Text } = Typography;

const CreateOrder = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады
  const [test, setTest] = useState([]); //test

  const columns = [
    {
      title: '№ п/п',
      dataIndex: 'number',
      render: (text) => <a>{text}</a>,
    },
    {
      title: 'Код МТР',
      dataIndex: 'codeMTR',
      render: (text) => <a>{text}</a>,
    },
    {
      title: 'Номер партии',
      dataIndex: 'numberPartMTR',
    },
    {
      title: 'Наименование МТР',
      dataIndex: 'nameMTR',
    },
    {
      title: 'Объект',
      dataIndex: 'nameActivity',
    },
    {
      title: 'Инвентарный номер объекта',
      dataIndex: 'numberActivity',
    },
    {
      title: 'Единицы измерения',
      dataIndex: 'nameDimension',
    },
    {
      title: 'Количество',
      dataIndex: 'amountMTR',
    },
    {
      title: 'Филиал',
      dataIndex: 'nameFilial',
    },
    {
      title: 'Режим Доставки МТР, условия транспортировки',
      dataIndex: 'nameDelivery',
    },
    {
      title: 'Примечание',
      dataIndex: 'note',
    },
  ];

  const createTable = () => {
    const table = [];
    for(let i=0; i <= 10; i++) {
      table.push({
        key: `${i}`,
        number: 'John Brown',
        codeMTR: 32,
        numberPartMTR: 'New York No.',
        nameMTR: 'New York No. 1 Lake Park',
        nameActivity: 'nameActivity',
        numberActivity: 'numberActivity',
        nameDimension: 'nameDimension',
        amountMTR: 'amountMTR',
        nameFilial: 'nameFilial',
        nameDelivery: 'nameDelivery',
        note: 'note',
      });
    }
   setTest(table)
  }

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
    createTable();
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
      >
        <Table
          rowSelection={rowSelection}
          columns={columns}
          dataSource={test}
          scroll={{
            x: '80%',
          }}
        />
        <Form.Item wrapperCol={{
          offset: 1,
        }}>
          <Space>
            <Button type="primary">Сохранить</Button>
            <Upload>
              <Button icon={<UploadOutlined />}>Экспорт из Excel</Button>
            </Upload>
          </Space>
        </Form.Item>
      </Form>
    </>
  )
}

export default CreateOrder;