import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { read, utils, writeFile } from 'xlsx';

import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';

import Box from '@mui/material/Box';

import { Button, Modal, Spin, Layout, Typography, DatePicker, theme, Collapse } from "antd";
import { FileExcelOutlined, SaveOutlined } from '@ant-design/icons';

import { api } from '../utils/ApiDirectories';
import { apiTable } from '../utils/ApiTableOrder';
import { api as apiTableApplication } from '../utils/ApiTableApplication';
import { api as apiApplication } from '../utils/ApiApplications';
import { api as apiOrder } from '../utils/ApiOrders';
import { Content } from 'antd/es/layout/layout';

const { Header, Footer } = Layout;
const { Text } = Typography;

const year = new Date();

const Application3 = () => {
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [deliveries, setDeliveries] = useState([]); //режимы доставки
  const [filials, setFilials] = useState([]); //филиалы
  const [dimensions, setDimensions] = useState([]); //единицы измерений
  const [tableData, setTableData] = useState([]) //данные из таблицы по распоряжению
  const [tableApplicationData, setTableApplicationData] = useState([]) //данные из таблицы по распоряжению
  const [saveData, setSaveData] = useState(false); //вывод сообщения о том, что данные сохранены в БД
  const [load, setLoad] = useState(false); //загрузка
  const [fileName, setFileName] = useState() //файл импорта
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно
  const [orderData, setOrderData] = useState([]); //информация о распоряжении

  console.log('orderData', orderData);
  const navigate = useNavigate();

  //запрос к БД на выгрузку всех МТР по движению МТР
  const getData = () => {
    setLoad(true);
    apiTableApplication.getTableApplications()
      .then(res => {
        console.log('getDataApplicationId', res);
        res.forEach((item, index) => {
          item.activity = item.tableOrder.activity;
          item.nameMTR = item.tableOrder.nameMTR;
          item.amountMTR = item.tableOrder.amountMTR;
          item.codeMTR = item.tableOrder.codeMTR;
          item.delivery = item.tableOrder.delivery;
          item.dimension = item.tableOrder.dimension;
          item.filial = item.tableOrder.filial;
          item.inventoryNumber = item.tableOrder.inventoryNumber;
          item.note = item.tableOrder.note;
          item.numberPartMTR = item.tableOrder.numberPartMTR;
        })
        setTableData(res);
        setLoad(false);
      })
  }

  const getOrders = () => {
    setLoad(true);
    apiOrder.getOrders()
      .then(res => {
        console.log('setOrderData', res);
        setOrderData(res);
        setLoad(false);
      })
  }

  //сохранение и выход на главную
  const handleSaveAndExit = () => {
    handleLocationMain();
  }

  //экспорт в Excel
  const handleExportData = () => {
    const headings = [[
      'id',
      'name',
      'date'
    ]];

    const wb = utils.book_new();
    const ws = utils.json_to_sheet([]);
    utils.sheet_add_aoa(ws, headings);
    utils.sheet_add_json(ws, tableData, { origin: 'A1', skipHeader: false });
    utils.book_append_sheet(wb, ws, 'Report');
    writeFile(wb, 'Report.xlsx');
  }

  //переход на главную
  function handleLocationMain() {
    setIsModalOpen(false);
    navigate('/');
  }

  //открыть модальное окно при выходе
  const showModal = () => {
    setIsModalOpen(true);
  };

  //закрыть модальное окно
  const handleCancel = () => {
    setIsModalOpen(false);
  };

  //column definitions - strongly typed if you are using TypeScript (optional, but recommended)
  const columns = useMemo(
    () => [
      {
        accessorKey: 'codeMTR',
        header: 'Код МТР',
        grow: false,
        size: 50,
        // muiTableHeadCellProps: { style: { color: 'green' } }, //custom props
        enableEditing: false, //disable a feature for this column
      },
      {
        accessorKey: 'numberPartMTR',
        header: 'Номер партии',
        enableEditing: false,
      },
      {
        accessorKey: 'nameMTR',
        header: 'Наименование МТР',
        enableEditing: false,
      },
      {
        accessorKey: 'dimension',
        editSelectOptions: dimensions,
        enableEditing: false,
        header: 'Ед.изм.',
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'activity',
        editSelectOptions: dataActivities,
        header: 'Объект',
        enableEditing: false,
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'inventoryNumber',
        header: 'Инвентарный номер объекта',
        enableEditing: false,
        muiTableHeadCellProps: { style: { fontSize: 12 } }, //размер шрифта
      },
      {
        accessorKey: 'amountMTR',
        header: 'Кол-во',
        enableEditing: false,
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'filial',
        editSelectOptions: filials,
        enableEditing: false,
        header: 'Филиал',
      },
      {
        accessorKey: 'delivery',
        editSelectOptions: deliveries,
        enableEditing: false,
        header: 'Режим доставки МТР',
      },
      {
        accessorKey: 'note',
        header: 'Примечание',
        enableEditing: false,
      },
      {
        columns: [
          {
            accessorKey: 'lengthObject',
            header: 'Длина, м'
          },
          {
            accessorKey: 'width',
            header: 'Ширина, м'
          },
          {
            accessorKey: 'height',
            header: 'Высота, м'
          }],
        header: "Массогобаритные характеристики",
        id: 'lengthWidthHeight',
        muiTableHeadCellProps: { style: { fontSize: 12 } }, //размер шрифта
      },
      {
        accessorKey: 'massa',
        header: 'Вес одной единицы',
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'total',
        header: 'Всего',
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'transport',
        header: 'Заявка на контейнер/автотранспорт',
        muiTableHeadCellProps: { style: { fontSize: 12 } }, //размер шрифта
        grow: false,
        size: 150,
      },
      {
        accessorKey: 'dateShipment',
        header: 'Дата отгрузки',
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'format',
        header: 'Груз сформирован в контейнер/автотранспорт',
        muiTableHeadCellProps: { style: { fontSize: 12 } }, //размер шрифта
        grow: false,
        size: 250,
      },
      {
        accessorKey: 'discarded',
        header: 'Отгружено',
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'remainder',
        header: 'Остаток',
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'transit',
        header: 'Наименование транзитного или конечного получателя груза',
        muiTableHeadCellProps: { style: { fontSize: 12 } }, //размер шрифта
        grow: false,
        size: 250,
      },
      {
        columns: [
          {
            accessorKey: 'numberM11',
            header: '№ накладной',
            grow: false,
            size: 50,
          },
          {
            accessorKey: 'dateM11',
            header: 'Дата накладной',
            grow: false,
            size: 50,
          }],
        header: 'Накладная форма № 11',
        id: 'm11',
      },
      {
        accessorKey: 'addNote',
        header: 'Примечание по доставке',
        grow: false,
        size: 50,
      },
      // {
      //   accessorFn: (originalRow) => parseInt(originalRow.age), //alternate way
      //   id: 'age', //id required if you use accessorFn instead of accessorKey
      //   header: 'Age',
      //   // Header: <i style={{ color: 'red' }}>Age</i>, //optional custom markup
      //   Cell: ({ cell }) => <DatePicker/>, //optional custom cell render
      // },
    ],
    [dataActivities, deliveries, dimensions, filials],
  );

  const table = useMaterialReactTable({
    columns,
    data: tableData,
    // createDisplayMode: 'row',
    // editDisplayMode: 'table',
    // enableEditing: true,
    // enableColumnPinning: true,
    enableRowNumbers: true,      //автоматическая нумерация строк
    // enableRowSelection: true,    //чекбоксы для строк
    // enableRowActions: true,      //баннер для чекбоксов внизу
    enableStickyHeader: true,    //закрепить шапку
    // positionActionsColumn: 'last', //доп кнопки в конце строк
    // positionToolbarAlertBanner: "bottom",
    // muiEditTextFieldProps: { variant: 'outlined' }, //отображение input
    // enableDensityToggle: false,
    // enableColumnActions: false,
    // enableSorting: false, //отключение сортировки по столбцам
    localization: MRT_Localization_RU,
    positionCreatingRow: "top",
    muiTableHeadCellProps: { align: 'center', fontSize: '0.1 rem', border: '1px solid rgba(224,224,224,1)' }, //выравнивание шапки по центру
    uiTableBodyCellProps: {
      sx: {
        p: '2px 16px'
      }
    },
    muiTableBodyRowProps: {
      sx: {
        height: '10px'
      }
    },
    initialState: {
      // columnPinning: { right: ['mrt-row-actions'] }, //закрепить столбцы
      // columnVisibility: { codeMTR: false, numberPartMTR: false, activity: false, inventoryNumber: false, }, //скрытие столбцов
      density: 'compact',
      pagination: { pageIndex: 0, pageSize: 10 },
    },
    muiTableHeadCellProps: {            //выравнивание шапки по центру и отрисовка границ
      align: 'center',
      sx: theme => ({
        borderRight: '1px solid rgba(224,224,224,1)',
        color: theme.palette.text.primary,
      })
    },
    // displayColumnDefOptions: {
    //   'mrt-row-actions': {
    //     muiTableHeadCellProps: {
    //       sx: {
    //         align: 'center',
    //         fontSize: '0.7 rem',
    //         border: '1px solid rgba(224,224,224,1)'
    //         // fontStyle: 'italic'
    //       }
    //     },
    //   },
    // },
    // enableColumnOrdering: false, //enable a feature for all columns
    // enableGlobalFilter: false, //turn off a feature

    getRowId: (row) => row.id,
    // muiToolbarAlertBannerProps: isLoadingUsersError
    //   ? {
    //       color: 'error',
    //       children: 'Error loading data',
    //     }
    //   : undefined,
    muiTableContainerProps: {
      sx: {
        minHeight: '500px',
      },
    },
    // renderRowActionMenuItems: ({
    //   closeMenu,
    //   row
    // }) => ([
    //   <MenuItem key={1} onClick={() => {
    //     deleteRow(row);
    //     closeMenu();
    //   }}>
    //     <DeleteIcon /> Удалить
    //   </MenuItem>]),

    // renderToolbarAlertBannerContent: ({table}) =>
    // <Box sx={{
    //   display: 'flex',
    //   gap: '10px'
    // }}>
    //   <Button color="error" variant="contained" onClick={() => deleteSelectRow(table.getSelectedRowModel().rows)} >
    //     Удалить выбранные строки
    //   </Button>
    // </Box>,

    // muiTableProps: ({
    //   sx: {
    //     caption: {
    //       captionSide: 'top'
    //     }
    //   }
    // }),
    // renderBottomToolbarCustomActions: () => (
    //   <Box sx={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
    //     <Button type="primary" onClick={() => { handleSaveDB() }} icon={<SaveOutlined />}>Сохранить</Button>
    //     {saveData && <span>&nbsp;Данные сохранены</span>}
    //   </Box>
    // ),
    // renderTopToolbarCustomActions: ({ table }) => (
    //   <>
    //     <Box
    //       sx={{
    //         display: 'flex',
    //         gap: '16px',
    //         padding: '8px',
    //         flexWrap: 'wrap',
    //       }}
    //     >
    //       <Button onClick={() => table.setCreatingRow(true)} icon={<PlusOutlined />}>Добавить строку</Button>
    //     </Box>
    //   </>
    // ),
  });

  //note: you can also pass table options as props directly to <MaterialReactTable /> instead of using useMaterialReactTable
  //but the useMaterialReactTable hook will be the most recommended way to define table options

  useEffect(() => {
    getData();
    getOrders();
  }, [])

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <>
      <Layout>
        <Header
          style={{
            display: 'flex',
            gap: '20px',
            alignItems: 'center',
            padding: '0 10px',
          }}
        >
          <Button type="primary" onClick={showModal} >Выход</Button>
          <Text type="success">Движение материально-технических ресурсов сформировано на основании {orderData.length} распоряжений</Text>

          <Button onClick={handleExportData} icon={<FileExcelOutlined />}>Выгрузить в Excel</Button>
          {fileName && <span>&nbsp;{fileName} загружен</span>}
        </Header>
        {load ?
          <Spin spinning={load} fullscreen />
          :
          <>
            {/* <Content */}
              {/* style={{
                margin: '24px 16px',
                padding: 4,
                minHeight: 80,
                background: colorBgContainer,
                borderRadius: borderRadiusLG,
              }}
            > */}
              {/* {orderData &&
                orderData.map((item, index) => (
                  <Text type="success">Информация построена на основании Распоряжений</Text>
                ))
              } */}
            {/* </Content> */}
            <Content
              style={{
                margin: '2px 16px',
                minHeight: 280,
                background: colorBgContainer,
                borderRadius: borderRadiusLG,
              }}
            >
              < MaterialReactTable table={table} />
            </Content>
          </>
        }
        <Footer style={{ textAlign: 'center' }}>
          © {year.getFullYear()}
        </Footer>
        <Modal
          open={isModalOpen}
          title="Выйти ?"
          footer={() => (
            <>
              <Button onClick={handleSaveAndExit}>Да</Button>
              <Button onClick={handleCancel}>Нет</Button>
            </>
          )}
        >
        </Modal>
      </Layout>
    </>
  )
}

export default Application3;
