import React from 'react';
import { Layout, Space } from 'antd';
import styleMain from './main.module.css';
const { Header, Footer, Sider, Content } = Layout;

const Main = () => {
  return (
    <Space direction="vertical" style={{ width: '100%' }} size={[0, 48]}>
      <Layout>
      <Header>InfoMTR</Header>
        <Layout>
          <Sider className={styleMain.siderStyle}>Sider</Sider>
          <Content className={styleMain.contentStyle}>Content</Content>
        </Layout>
        <Footer className={styleMain.footerStyle}>Footer</Footer>
      </Layout>
    </Space>
  )
}

export default Main;
