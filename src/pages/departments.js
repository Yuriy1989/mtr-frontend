import { Divider, Form, Input } from 'antd';
import SubmitButton from '../components/button/Button';
import { api } from '../utils/Api'

const Departments = () => {
  const [form] = Form.useForm();

  const onFinishFailed = (errorInfo) => {
    console.error('Failed', errorInfo);
  }

  const onFinish = (values) => {
    api.createDepartment(values)
    .then(res => {
      if(res.success === true) {
        console.log(res);
      }
    })
  };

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
    </>
  )
}

export default Departments;