import { Layout } from 'antd';
import MainMenu from '../../components/menu/Menu';
import styleApp from './App.module.css';
import { Outlet } from 'react-router-dom';

const { Header, Footer, Sider, Content} = Layout;
const year = new Date();

const LayoutMain = () => {
  return (
    <div className={styleApp.bodyMain}>
      <Header className={styleApp.header}>Информационная система по контролю материально-технических ресурсов</Header>
      <Layout className={styleApp.main}>
        <Sider className={styleApp.siderStyle}>
          <MainMenu />
        </Sider>
        <Content className={styleApp.contentStyle}>
          <Outlet />
        </Content>
      </Layout>
      <Footer className={styleApp.footer}>© {year.getFullYear()}</Footer>
    </div>
  )
}

export default LayoutMain;