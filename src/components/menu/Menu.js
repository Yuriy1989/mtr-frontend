import React from 'react';
import { Menu } from 'antd';
import { v4 as uuidv4 } from 'uuid';
import { OBJECT_MENU }from '../../constants/menu';
import { NavLink } from 'react-router-dom';

const catalog = OBJECT_MENU.map((item, index) => {
  const key = String(index + 1); //index верхнего меню
  return {
    key: `sub${key}`,               //index верхнего меню
    icon: React.createElement(item.icon), //иконка верхнего меню
    label: item.menuLevel_2.length === 0 ? <NavLink to={`${item.url}`}>{item.nameMenu}</NavLink>
     : item.nameMenu,          //наименование верхнего меню
    children: item.menuLevel_2.length !== 0 ? item.menuLevel_2.map((_, j) => {
      return {
        key: `${uuidv4()}`,  //index нижнего меню
        label: <NavLink to={`${item.menuLevel_2[j].url}`}>{item.menuLevel_2[j].name}</NavLink>,  //наименование нижнего меню
      };
    }) : null,
  };
});


const MainMenu = () => {

  return (
    <Menu
      mode="inline"
      defaultSelectedKeys={['1']}
      style={{
        height: '100%',
        width: '220px',
      }}
      items={catalog}
    />
  );
}

export default MainMenu;