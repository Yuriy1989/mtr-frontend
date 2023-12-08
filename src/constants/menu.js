import { 
    FileDoneOutlined,
    FileTextOutlined,
    LaptopOutlined,
    NotificationOutlined,
    UserOutlined
} from '@ant-design/icons';

export const menuLevel_1 = [
    'Главная',
    'Распоряжения',
    'Приложение № 3',
    'Отчеты',
    'Справочники',
    'Настройки',
];
export const menuLevel_2_Orders = [
    'Создать',
    'Просмотр',
    'Печать',
];
export const menuLevel_2_Directories = [
    'Пользователи',
    'Склады',
    'Отделы',
    'Участки',
    'Филиалы',
    'Объекты',
    'Режимы доставки',
    'Единицы изменения',
];
export const MENU_NAME = [
    FileDoneOutlined,
        ['Главная'],
    FileTextOutlined,
];

export const OBJECT_MENU = [
    {
        'icon': FileDoneOutlined,
        'nameMenu': 'Главная',
        'menuLevel_2': menuLevel_2_Orders,
    },
    {
        'icon': FileTextOutlined,
        'nameMenu': 'Приложение № 3',
        'menuLevel_2': [1,2,3],
    },
    {
        'icon': FileTextOutlined,
        'nameMenu': 'Отчеты',
        'menuLevel_2': [1,2,3],
    },
    {
        'icon': FileTextOutlined,
        'nameMenu': 'Справочники',
        'menuLevel_2': menuLevel_2_Directories,
    },
    {
        'icon': LaptopOutlined,
        'nameMenu': 'Настройки',
        'menuLevel_2': [1,2,3],
    }
]