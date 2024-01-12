import { Routes, Route } from 'react-router-dom';
import { Layout, Space, Divider } from 'antd';
import styleApp from './App.module.css';
import MainMenu from '../../components/menu/Menu';
import Main from '../../pages/main';
import Users from '../../pages/users';
import Departments from '../../pages/departments';
import Filials from '../../pages/filials';
import Storages from '../../pages/storages';

const { Header, Footer, Sider, Content } = Layout;
const year = new Date();

function App() {
  return (
    <>
      <Space direction="vertical" style={{ width: '100%' }} size={[0, 48]}>
        <Layout className={styleApp.bodyMain}>
          <Header className={styleApp.header}>Информационная система по контролю материально-технических ресурсов</Header>
          <Layout className={styleApp.main}>
            <Sider className={styleApp.siderStyle}>
              <MainMenu />
            </Sider>
            <Content className={styleApp.contentStyle}>
              <Routes>
                <Route path='/' element={<Main />} />
                <Route path='/users' element={<Users />} />
                <Route path='/departments' element={<Departments />} />
                <Route path='/filials' element={<Filials />} />
                <Route path='/storages' element={<Storages />} />
              </Routes>
            </Content>
          </Layout>
          <Footer className={styleApp.footer}>© {year.getFullYear()}</Footer>
        </Layout>
      </Space>
    </>
  );
}

export default App;
