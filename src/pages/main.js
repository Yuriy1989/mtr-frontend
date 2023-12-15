import React from 'react';
import { Layout, Space, Divider } from 'antd';
import styleMain from './main.module.css';
import MainMenu from '../components/menu/Menu';
import Users from '../components/users/Users';
const { Header, Footer, Sider, Content } = Layout;

const year = new Date();

const Main = () => {
  return (
    <Space direction="vertical" style={{ width: '100%' }} size={[0, 48]}>
      <Layout className={styleMain.bodyMain}>
        <Header className={styleMain.header}>Информационная система по контролю материально-технических ресурсов</Header>
        <Layout className={styleMain.main}>
          <Sider className={styleMain.siderStyle}>
            <MainMenu />
          </Sider>
          <Content className={styleMain.contentStyle}>
            <Divider orientation="left">Пользователи</Divider>
            <Users />
          </Content>
        </Layout>
        <Footer className={styleMain.footer}>© {year.getFullYear()}</Footer>
      </Layout>
    </Space>
  )
}

export default Main;
