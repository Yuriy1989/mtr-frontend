import { Divider, Form, Input, Layout, Table } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/Api'
import { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const Departments = () => {
  const [form] = Form.useForm();
  const [dataDepartments, setDataDepartments] = useState([]);
  const [flag, setFlag] = useState({});

  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  console.log('flag', flag);

  const onFinish = (values) => {
    console.log('values', values);
    setFlag(values);
    console.log('flag', flag);
    // setDataDepartments([...values]);
    api.createDepartment(values)
    .then(res => {
      if(res.success === true) {
        console.log('res', res.success);
        setFlag(values);
        // getDepartments();
      }
    })
  };

  const columns = [
    {
      title: '#',
      dataIndex: 'id',
      // key: `${uuidv4()}`,
    },
    {
      title: 'Name',
      dataIndex: 'nameDepartment',
      // key: `${uuidv4()}`,
      render: (nameDepartment) => <a>{nameDepartment}</a>,
    }
  ]

  const data = [
    {
      key: '1',
      namex: 'John Brown',
      index: 32,
    },
    {
      key: '2',
      namex: 'Jim Green',
      index: 30,
    },
    {
      key: '3',
      namex: 'Joe Black',
      index: 23,
    },
  ]

  const getDepartments = async () => {
    const datax = await api.getDepartmentsAll()
    console.log('dataDepartments');
    console.log('datax', datax);
    setDataDepartments(datax);
    console.log(dataDepartments);
  }

  useEffect(() => {
    const test = getDepartments();
    // console.log('effect');
    // setDataDepartments(test);
    console.log(dataDepartments);
  }, [flag])

  return (
    <>
      <Divider orientation="left">Отделы</Divider>
      <Form
        form={form}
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
           <SubmitButton form={form} />
        </Form.Item>
      </Form>
      <Layout style={{ padding: '0 24px 24px' }}>
        <Table columns={columns} dataSource={dataDepartments}/>
      </Layout>
      <button onClick={getDepartments}>click</button>
    </>
  )
}

export default Departments;