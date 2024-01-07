import { Divider, Form, Input, Layout, Table } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/Api'
import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import TableDirectories from '../components/dataTable/DataTable';

const Departments = () => {
  const [form] = Form.useForm();
  const [dataDepartments, setDataDepartments] = useState([]);

  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  const onFinish = useCallback((values) => {
    api.createDepartment(values)
      .then(res => {
        getDepartmentsTest();
        console.log('dataDepartments', dataDepartments);
      })

  }, []);

  const columns = [
    {
      title: '#',
      dataIndex: 'id',
      // key: `'${uuidv4()}'`,
      key: 'id'
    },
    {
      title: 'Name',
      dataIndex: 'nameDepartment',
      key: `'${uuidv4()}'`,
      // render: (nameDepartment) => <a href='#'>{nameDepartment}</a>,
    }
  ]

  const getDepartments = async () => {
    const dataAll = await api.getDepartmentsAll();
    setDataDepartments(dataAll);
    console.log('dataDepartments', dataAll);
  }

  const getDepartmentsTest = () => {
    api.getDepartmentsAll()
      .then(res => {
        setDataDepartments(res);
      })
      .catch((err) => console.log(err));
    // console.log('dataDepartments', dataAll);
  }

  useEffect(() => {
    getDepartments();

  }, [onFinish])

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
      {
        dataDepartments &&  <TableDirectories columns={columns} data={dataDepartments}/>
      }
     </>
  )
}

export default Departments;