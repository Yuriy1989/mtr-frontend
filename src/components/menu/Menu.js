import React from 'react';
// import { FileDoneOutlined, LaptopOutlined, NotificationOutlined, UserOutlined } from '@ant-design/icons';
import { Menu } from 'antd';
import { MENU_NAME, OBJECT_MENU }from '../../constants/menu';

console.log(MENU_NAME[1][0]);
console.log(OBJECT_MENU);


// const items2 = [MENU_NAME[0], LaptopOutlined, NotificationOutlined].map((icon, index) => {
//   const key = String(index + 1); 
//   return {
//     key: `sub${key}`,
//     icon: React.createElement(icon),
//     label: `subnav ${key}`,
//     children: new Array(4).fill(null).map((_, j) => {
//       const subKey = index * 4 + j + 1;
//       return {
//         key: subKey,
//         label: `option${subKey}`,
//       };
//     }),
//   };
// });


const catalog = OBJECT_MENU.map((item, index) => {
  const key = String(index + 1); //index верхнего меню
  return {
    key: `sub${key}`,               //index верхнего меню
    icon: React.createElement(item.icon), //иконка верхнего меню
    label: `${item.nameMenu}`,          //наименование верхнего меню
    children: item.menuLevel_2.map((_, j) => {
      const subKey = index + j;  // --------необходимо сделать через GUID--------
      return {
        key: `${item.menuLevel_2[j]}`,  //index нижнего меню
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