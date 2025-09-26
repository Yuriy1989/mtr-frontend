import { useState } from "react";
import { Layout, Modal, Avatar, Dropdown } from "antd";
import { UserOutlined } from '@ant-design/icons';
import MainMenu from "../../components/menu/Menu";
import styleApp from "./App.module.css";
import { Outlet } from "react-router-dom";
import { logout } from "../../services/store/slices/userSlice";
import { useDispatch, useSelector } from "react-redux";

const { Header, Footer, Sider, Content } = Layout;
const year = new Date();

const LayoutMain = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.users.userData);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleClick = () => {
    dispatch(logout());
    window.location.href = "/login";
    setIsModalVisible(false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  // меню для Avatar
  const items = [
    {
      key: "logout",
      label: "Выйти",
      onClick: showModal,
    },
  ];

  return (
    <div className={styleApp.bodyMain}>
      <Layout>
        <Header
          className={styleApp.header}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            Информационная система по контролю материально-технических ресурсов
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span>{user?.firstName} {user?.lastName}</span>
            <Dropdown menu={{ items }} placement="bottomRight" arrow>
              <Avatar
                size="large"
                icon={<UserOutlined />}
                style={{ backgroundColor: '#fde3cf', color: '#f56a00', cursor: "pointer" }}
              />
            </Dropdown>
          </div>
        </Header>

        <Layout className={styleApp.main}>
          <Sider className={styleApp.siderStyle}>
            <MainMenu />
          </Sider>
          <Content className={styleApp.contentStyle}>
            <Outlet />
          </Content>
        </Layout>

        <Footer className={styleApp.footer}>Югорское Управление материально-технического снабжения и комплектации © {year.getFullYear()}</Footer>
      </Layout>

      {/* Модалка выхода */}
      <Modal
        title="Вы точно хотите выйти?"
        open={isModalVisible}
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
