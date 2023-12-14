import React from 'react';
import { Layout, Space, Divider } from 'antd';
import styleMain from './main.module.css';
import MainMenu from '../components/menu/Menu';
import Users from '../components/users/Users';
const { Header, Footer, Sider, Content } = Layout;

const headerStyle = {
  textAlign: 'left',
  color: '#fff',
  backgroundColor: '#001529',
};

const footerStyle = {
  textAlign: 'center',
  color: '#fff',
  backgroundColor: '#001529',
};

const year = new Date();

const Main = () => {
  return (
    <Space direction="vertical" style={{ width: '100%' }} size={[0, 48]}>
      <Layout>
        <Header style={headerStyle}>Информационная система материально-технических ресурсов</Header>
        <Layout>
          <Sider className={styleMain.siderStyle}>
            <MainMenu />
          </Sider>
          <Content className={styleMain.contentStyle}>
            <Divider orientation="left">Пользователи</Divider>
            <p>123</p>
            <Users />
          </Content>
        </Layout>
        <Footer style={footerStyle}>© {year.getFullYear()}</Footer>
      </Layout>
    </Space>
  )
}

export default Main;
