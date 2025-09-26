import React from "react";
import { Menu } from "antd";
import { v4 as uuidv4 } from "uuid";
import { OBJECT_MENU } from "../../constants/menu";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";

// нормализация ролей к числам
const normalizeRoles = (roles) =>
  (roles || [])
    .map((r) => Number(r))
    .filter((n) => !Number.isNaN(n));

const MainMenu = () => {
  // получаем роли пользователя из стора
  const userData = useSelector((state) => state.users.userData);
  const userRoles = normalizeRoles(userData?.roles);

  const canSee = (item) => {
    const required = normalizeRoles(item?.rolesRequired || []);
    if (required.length === 0) return true;            // нет ограничения — видно всем
    return required.some((r) => userRoles.includes(r)); // OR-логика: достаточно одной роли
  };

  const catalog = OBJECT_MENU
    .map((item, index) => {
      const key = String(index + 1);
      const childrenSrc = Array.isArray(item.menuLevel_2) ? item.menuLevel_2 : [];
      const visibleChildren = childrenSrc.filter(canSee);
      const hasChildren = visibleChildren.length > 0;

      // если родитель недоступен или нет url и не осталось детей — скрываем
      if (!canSee(item) || (!hasChildren && !item.url)) return null;

      return {
        key: `sub${key}`,
        icon: React.createElement(item.icon),
        label: hasChildren ? (
          item.nameMenu
        ) : (
          <NavLink to={item.url}>{item.nameMenu}</NavLink>
        ),
        children: hasChildren
          ? visibleChildren.map((child) => ({
              key: uuidv4(),
              label: <NavLink to={child.url}>{child.name}</NavLink>,
            }))
          : null,
      };
    })
    .filter(Boolean);

  return (
    <Menu
      mode="inline"
      defaultSelectedKeys={["sub1"]}
      style={{ height: "100%", width: 220 }}
      items={catalog}
    />
  );
};

export default MainMenu;
