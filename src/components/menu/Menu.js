import React from 'react';
import { Menu } from 'antd';
import { v4 as uuidv4 } from 'uuid';
import { OBJECT_MENU }from '../../constants/menu';

const catalog = OBJECT_MENU.map((item, index) => {
  const key = String(index + 1); //index верхнего меню
  return {
    key: `sub${key}`,               //index верхнего меню
    icon: React.createElement(item.icon), //иконка верхнего меню
    label: `${item.nameMenu}`,          //наименование верхнего меню
    children: item.menuLevel_2.map((_, j) => {
      return {
        key: `${uuidv4()}`,  //index нижнего меню
        label: `${item.menuLevel_2[j]}`,  //наименование нижнего меню
      };
    }),
  };
});


const MainMenu = () => {

  return (
    <Menu
      mode="inline"
      defaultSelectedKeys={['1']}
      defaultOpenKeys={['sub1']}
      style={{
        height: '100%',
      }}
      items={catalog}
    />
  );
}

export default MainMenu;