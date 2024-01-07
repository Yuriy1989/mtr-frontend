import { Layout, Table } from 'antd';

const TableDirectories = (columns, dataDepartments) => {

  const columnss = [
    {
      title: '#',
      dataIndex: 'id',
      // key: `'${uuidv4()}'`,
      key: 'id'
    },
    {
      title: 'Name',
      dataIndex: 'nameDepartment',
      key: 'id',
      // render: (nameDepartment) => <a href='#'>{nameDepartment}</a>,
    }
  ]

  const dataSource = [
    {
      key: '1',
      nameDepartment: 'Mike',
    },
    {
      key: '2',
      nameDepartment: 'John',
    },
  ];

  console.log('data Table component', dataDepartments);
  console.log('columns', columns);

  return (
    <>
      <Layout style={{ padding: '0 24px 24px' }}>
        {/* {
          dataDepartments && <Table columns={columns} dataSource={dataDepartments}/>
        } */}
       </Layout>
    </>
  )
}

export default TableDirectories;