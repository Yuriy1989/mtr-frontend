import { Divider, Form, Input, Select, Table } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/ApiDirectories'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const { Option } = Select;

const CreateOrder = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии нового распоряжения
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады
  const [selectionType, setSelectionType] = useState('checkbox');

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
  const data = [
    {
      key: '1',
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
    },
    {
      key: '2',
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
    },
    {
      key: '3',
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
    },
    {
      key: '4',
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
    },
  ];

  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
    },
    getCheckboxProps: (record) => ({
      disabled: record.name === 'Disabled User',
      // Column configuration not to be checked
      name: record.name,
    }),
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
  }, [])

  return (
    <>
      <Divider orientation="left">Распоряжение</Divider>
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
        </Form.Item>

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

        <Table
          rowSelection={{
            type: selectionType,
            ...rowSelection,
          }}
          columns={columns}
          dataSource={data}
        />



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

export default CreateOrder;