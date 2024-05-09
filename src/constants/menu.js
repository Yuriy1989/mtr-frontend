import {
    FileDoneOutlined,
    FileTextOutlined,
    LaptopOutlined,
} from '@ant-design/icons';

const menuLevel_2_Orders = [
    {
        'name': 'Создать',
        'url':'/order'
    },
    {
        'name': 'Просмотр',
        'url':'/showOrders'
    },
    {
        'name': 'Печать',
        'url':'/users'
    },
];

export const menu_CreateOrders = [
  {
      'icon': FileDoneOutlined,
      'nameMenu': 'Выход',
      'url':'/'
  },
  {
      'icon': FileDoneOutlined,
      'nameMenu': 'Просмотр',
      'url':'/showOrders'
  },
];

const menuLevel_2_Apllication = [
  {
      'name': 'Создать',
      'url':'/application'
  },
  {
      'name': 'Просмотр',
      'url':'/showApplication'
  },
  {
      'name': 'Печать',
      'url':'/printApllication'
  },
];
export const menuLevel_2_Directories = [
    {
        'name': 'Пользователи',
        'url':'/users'
    },
    {
        'name': 'Склады',
        'url':'/storages'
    },
    {
        'name': 'Отделы',
        'url':'/departments'
    },
    {
        'name': 'Участки',
        'url':'/regions'
    },
    {
        'name': 'Филиалы',
        'url':'/filials'
    },
    {
        'name': 'Объекты',
        'url':'/activities'
    },
    {
        'name': 'Режимы доставки',
        'url':'/deliveries'
    },
    {
        'name': 'Единицы изменения',
        'url':'/dimensions'
    },
];

export const OBJECT_MENU = [
    {
        'icon': FileDoneOutlined,
        'nameMenu': 'Главная',
        'menuLevel_2': [],
        'url': '/'
    },
    {
        'icon': FileDoneOutlined,
        'nameMenu': 'Распоряжения',
        'menuLevel_2': menuLevel_2_Orders,
    },
    {
        'icon': FileTextOutlined,
        'nameMenu': 'Приложение № 3',
        'menuLevel_2': menuLevel_2_Apllication,
    },
    {
        'icon': FileTextOutlined,
        'nameMenu': 'Отчеты',
        'menuLevel_2': menuLevel_2_Orders,
    },
    {
        'icon': FileTextOutlined,
        'nameMenu': 'Справочники',
        'menuLevel_2': menuLevel_2_Directories,
    },
    {
        'icon': LaptopOutlined,
        'nameMenu': 'Настройки',
        'menuLevel_2': menuLevel_2_Orders,
    }
]