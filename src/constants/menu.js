import {
  FileDoneOutlined,
  FileTextOutlined,
  LaptopOutlined,
} from "@ant-design/icons";

const menuLevel_2_Settings = [
  {
    name: "Журнал",
    url: "/settings/journal",
    rolesRequired: [101],
  },
];

export const menu_CreateOrders = [
  {
    icon: FileDoneOutlined,
    nameMenu: "Выход",
    url: "/",
  },
  {
    icon: FileDoneOutlined,
    nameMenu: "Просмотр",
    url: "/showOrders",
  },
];

const menuLevel_2_Apllication = [
  {
    name: "Сформировать",
    url: "/application",
  },
  {
    name: "Реестр",
    url: "/showApplications",
  },
];

const menuLevel_2_Request = [
  {
    name: "На согласование",
    url: "/transport-requests"
  },
  {
    name: "Реестр",
    url: "/transport-requests/registry"
  },
];

export const menuLevel_2_Directories = [
  {
    name: "Пользователи",
    url: "/users",
    // виден только Админу (роль 100)
    rolesRequired: [100],
  },
  {
    name: "Склады",
    url: "/storages",
    rolesRequired: [100],
  },
  {
    name: "Отделы",
    url: "/departments",
    rolesRequired: [100],
  },
  {
    name: "Участки",
    url: "/regions",
    rolesRequired: [100],
  },
  {
    name: "Филиалы",
    url: "/filials",
    rolesRequired: [100],
  },
  {
    name: "Объекты",
    url: "/activities",
    rolesRequired: [100],
  },
  {
    name: "Режимы доставки",
    url: "/deliveries",
    rolesRequired: [100],
  },
  {
    name: "Единицы изменения",
    url: "/dimensions",
    rolesRequired: [100],
  },
  {
    name: "Импорт данных",
    url: "/importVL06",
    rolesRequired: [100, 11],
  },
];

export const OBJECT_MENU = [
  {
    icon: FileDoneOutlined,
    nameMenu: "Главная",
    menuLevel_2: [],
    url: "/",
  },
  {
    icon: FileDoneOutlined,
    nameMenu: "Служебные записки",
    menuLevel_2: [],
    url: "/zapiska",
    rolesRequired: [100, 30, 20, 11],
  },
  {
    icon: FileTextOutlined,
    nameMenu: "Движение МТР",
    menuLevel_2: menuLevel_2_Apllication,
    rolesRequired: [100, 20, 30, 40, 50],
  },
  {
    icon: FileTextOutlined,
    nameMenu: "Заявки на транспорт",
    menuLevel_2: menuLevel_2_Request,
    rolesRequired: [100, 20, 30],
  },
  {
    nameMenu: "Отчёты",
    icon: require("@ant-design/icons").BarChartOutlined,
    rolesRequired: [100, 40, 50, 20],
    menuLevel_2: [
      {
        name: "Приложение 3",
        url: "/reports/app3",
      },
      { name: "Сводная по Приложениям 3", url: "/reports/app3-summary" },
    ],
  },
  {
    icon: FileTextOutlined,
    nameMenu: "Справочники",
    menuLevel_2: menuLevel_2_Directories,
  },
  {
    icon: LaptopOutlined,
    nameMenu: "Настройки",
    menuLevel_2: menuLevel_2_Settings,
    rolesRequired: [100],
  },
];
