import { Routes, Route } from 'react-router-dom';
import { Layout, Space } from 'antd';
import styleApp from './App.module.css';
import MainMenu from '../../components/menu/Menu';
import Main from '../../pages/main';
import Users from '../../pages/users';
import Departments from '../../pages/departments';
import Filials from '../../pages/filials';
import Storages from '../../pages/storages';
import Regions from '../../pages/regions';
import Dimensions from '../../pages/dimensions';
import Deliveries from '../../pages/deliveries';
import Activities from '../../pages/activities';
import Login from '../../pages/login';
import Order from '../../pages/order';
import CreateOrder from '../../pages/createOrder';

const { Header, Footer, Sider, Content } = Layout;
const year = new Date();

function App() {
  return (
    <>
      {/* <Space direction="vertical" style={{ width: '100%' }} size={[0, 48]}> */}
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
                <Route path='/regions' element={<Regions />} />
                <Route path='/deliveries' element={<Deliveries />} />
                <Route path='/dimensions' element={<Dimensions />} />
                <Route path='/activities' element={<Activities />} />
                <Route path='/order' element={<Order />} />
                <Route path='/createOrder' element={<CreateOrder />} />
                <Route path='/login' element={<Login />} />
                </Routes>
              </Content>
            </Layout>
          <Footer className={styleApp.footer}>© {year.getFullYear()}</Footer>
        </Layout>
      {/* </Space> */}
    </>
  );
}

export default App;
