import { useState } from "react";
import { Layout, Button, Modal  } from "antd";
import MainMenu from "../../components/menu/Menu";
import styleApp from "./App.module.css";
import { Outlet } from "react-router-dom";
import { logout } from "../../services/store/slices/userSlice";
import { useDispatch } from "react-redux";

const { Header, Footer, Sider, Content } = Layout;
const year = new Date();

const LayoutMain = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const dispatch = useDispatch();

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleClick = () => {
    dispatch(logout());
    window.location.href = "/login";
    setIsModalVisible(false); // Закрытие модалки после выхода
  };

  const handleCancel = () => {
    setIsModalVisible(false); // Закрытие модалки при отмене
  };

  return (
    <div className={styleApp.bodyMain}>
      <Layout>
        <Header className={styleApp.header} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            Информационная система по контролю материально-технических ресурсов
          </div>
          <Button color="danger" variant="solid" onClick={showModal}>
            Выход
          </Button>
        </Header>
        <Layout className={styleApp.main}>
          <Sider className={styleApp.siderStyle}>
            <MainMenu />
          </Sider>
          <Content className={styleApp.contentStyle}>
            <Outlet />
          </Content>
        </Layout>
        <Footer className={styleApp.footer}>© {year.getFullYear()}</Footer>
      </Layout>

      {/* Модальное окно для подтверждения выхода */}
      <Modal
        title="Вы точно хотите выйти?"
        visible={isModalVisible}
        onOk={handleClick}
        onCancel={handleCancel}
        okText="Да"
        cancelText="Нет"
      >
        <p>Выход из приложения приведет к завершению текущей сессии.</p>
      </Modal>
    </div>
  );
};

export default LayoutMain;
