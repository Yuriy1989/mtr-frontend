import { Form, Layout, Table } from 'antd';

const TableDirectories = ({columns, data, cancel, EditableCell}) => {
  const [form] = Form.useForm();
  return (
    <>
      <Layout style={{ padding: '0 24px 24px' }}>
        <Form form={form} name='tableDepartment' component={false}>
        <Table
          components={{
            body: {
              cell: EditableCell,
            },
          }}
          columns={columns}
          dataSource={data}
          bordered
          rowClassName="editable-row"
          pagination={{
            onChange: cancel,
          }}
        />
        </Form >
      </Layout >
    </>
  )
}

export default TableDirectories;