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
      'name': 'Сформировать',
      'url':'/application'
  },
  {
      'name': 'Просмотр',
      'url':'/showApplications'
  },
];

const menuLevel_2_Request = [
  {
      'name': 'На рассмотрении',
      'url':'/application'
  },
  {
      'name': 'На согласовании',
      'url':'/showApplications'
  },
  {
    'name': 'Реестр',
    'url':'/showApplications'
  },
];
const menuLevel_2_PDO = [
  {
      'name': 'Приложение № 3',
      'url':'/application3'
  },
  {
      'name': 'Другие',
      'url':'/showApplication'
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
    {
      'name': 'Импорт данных',
      'url':'/importData'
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
        'nameMenu': 'Служебные записки',
        'menuLevel_2': [],
        'url': '/zapiska'
    },
    {
        'icon': FileDoneOutlined,
        'nameMenu': 'Распоряжения',
        'menuLevel_2': menuLevel_2_Orders,
    },
    {
        'icon': FileTextOutlined,
        'nameMenu': 'Движение МТР',
        'menuLevel_2': menuLevel_2_Apllication,
    },
    {
      'icon': FileTextOutlined,
      'nameMenu': 'Заявки на автотранспорт',
      'menuLevel_2': menuLevel_2_Request,
    },
    {
        'icon': FileTextOutlined,
        'nameMenu': 'Отчеты',
        'menuLevel_2': menuLevel_2_PDO,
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