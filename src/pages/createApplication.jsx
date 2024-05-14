import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { read, utils, writeFile } from 'xlsx';

import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';

import Box from '@mui/material/Box';

import { Button, Modal, Spin, Layout, Typography, DatePicker } from "antd";
import { FileExcelOutlined, SaveOutlined } from '@ant-design/icons';

import { api } from '../utils/ApiDirectories';
import { apiTable } from '../utils/ApiTableOrder';
import { api as apiTableApplication } from '../utils/ApiTableApplication';
import { api as apiApplication } from '../utils/ApiApplications';
import { api as apiOrder } from '../utils/ApiOrders';

const { Header, Footer } = Layout;
const { Text } = Typography;

const year = new Date();

const CreateApplication = () => {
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
  const [orderData, setOrderData] = useState({}); //информация о распоряжении
  const [applicationData, setApplicationData] = useState({}); //информация о движение МТР
  // const orderData = useSelector((state) => state.orders.orderName);

  const navigate = useNavigate();
  const { idApplication } = useParams();
  const { state } = useLocation();

  // console.log('state', state);
  const idOrder = state.key;

  // console.log('tableApplicationData', tableApplicationData);
  // console.log('tableData', tableData);

  //запрос к БД на выгрузку всех МТР из распоряжения
  const getDataOrder = (idOrder) => {
    setLoad(true);
    apiOrder.getOrderById(idOrder)
      .then(res => {
        setOrderData(res);
        apiTable.getTableOrder(idOrder)
          .then(res => {
            res.forEach((item, index) => {
              item.number = index + 1;
              item.lengthObject = null;
              item.width = null;
              item.height = null;
              item.massa = null;
              item.dateRequest = null;
              item.transport = null;
              item.dateShipment = null;
              item.format = null;
              item.discarded = null;
              item.remainder = null;
              item.transit = null;
              item.numberM11 = null;
              item.dateM11 = null;
              item.addNote = null;
              item.tableOrder = item.id;
              item.application = idApplication;
            })

            const newData = res.map(obj => {
              const {id, ...rest} = obj;
              return Object.fromEntries(Object.entries(rest));
            })

            // console.log('res in db', newData);
            setTableData(newData);
            setLoad(false);
          })
      })
  }

  //запрос к БД на выгрузку всех МТР по движению МТР
  const getDataApplicationId = (idApplication) => {
    setLoad(true);
    apiApplication.getApplicationById(idApplication)
      .then(res => {
        // console.log('getDataApplicationId', res);
        apiTableApplication.getTableApplicationById(idApplication)
          .then(res => {
            // console.log('getTableApplicationById',res);
            res.forEach((item, index) => {
              item.activity = item.tableOrder.activity;
              item.nameMTR =  item.tableOrder.nameMTR;
              item.amountMTR = item.tableOrder.amountMTR;
              item.codeMTR = item.tableOrder.codeMTR;
              item.delivery = item.tableOrder.delivery;
              item.dimension = item.tableOrder.dimension;
              item.filial = item.tableOrder.filial;
              item.inventoryNumber = item.tableOrder.inventoryNumber;
              item.note = item.tableOrder.note;
              item.numberPartMTR = item.tableOrder.numberPartMTR;
              item.tableOrder = item.id;
              item.application = idApplication;
            })

            // const newData = res.map(obj => {
            //   const {id, ...rest} = obj;
            //   return Object.fromEntries(Object.entries(rest));
            // })

            // console.log('res in db', newData);
            setTableApplicationData(res);
            setLoad(false);
          })
      })
  }

  //добавление в store новой строки
  const handleSaveNewRow = ({
    table,
    values
  }) => {
    const result = [values, ...tableData];
    setTableData([...result]);
    table.setCreatingRow(null);
    setSaveData(false)
  };

  //редактирование строки
  const handleEditRow = ({
    exitEditingMode,
    row,
    values
  }) => {
    values.id = row.id;
    tableData[row.index] = values;
    setTableData([...tableData]);
    setSaveData(false);
    exitEditingMode();
  };

  //сохрание всех данных
  const handleSaveDB = async () => {
    setLoad(true);

    const newData = tableData.map(obj => {
      const {
        activity,
        delivery,
        amountMTR,
        codeMTR,
        createdAt,
        updatedAt,
        dimension,
        filial,
        inventoryNumber,
        nameMTR,
        numberPartMTR,
        note,
        number,
        ...rest} = obj;
      return Object.fromEntries(Object.entries(rest));
    })


    let patchData = newData.filter(item => item.id);
    let updateData = newData.filter(item => !item.id);
    console.log('patchData', patchData);
    console.log('updateData', updateData);

    try {
      const promises = [
        ...patchData.map(item => apiTableApplication.patchTableApplication(item)),
        ...updateData.map(item => apiTableApplication.createTableApplication(item))
      ];

      await Promise.all(promises);

      getDataOrder(idOrder);

      setFileName(false);
      setLoad(false);
      setSaveData(true);
    } catch (error) {
      console.log(error);
    }
  };

  //сохранение и выход на главную
  const handleSaveAndExit = async () => {
    setLoad(true);
    try {
      await handleSaveDB()
      setLoad(false);
      handleCancel();
      handleLocationMain();
    } catch (error) {
      console.log(error);
    }
  }

  //удаление строки
  const deleteRow = (row) => {
    const data = { id: row.id };
    apiTable.deleteTableOrder(data)
      .then(res => {
        const result = tableData.filter((item, index) => index !== Number(row.id));
        setTableData([result]);
      })
      .catch((err) => console.log(err));
  }

  //удаление выбранных строк
  async function deleteSelectRow (data) {
    try {
      const deletePromises = data.map(row => apiTable.deleteTableOrder(row));
      await Promise.all(deletePromises);

      const updatedTableData = tableData.filter(item => !data.some(row => row.id === item.id));
      setTableData(updatedTableData);

      console.log("Table data updated successfully");
    } catch (error) {
      console.error("An error occurred while deleting rows:", error);
    }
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

  //импорт из Excel
  const handleImportData = async (e) => {
    setLoad(true);
    const file = e.target.files[0];
    setFileName(file.name);
    const data = await file.arrayBuffer();
    const wb = read(data, { cellText: false, cellDates: true });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const jsonData = utils.sheet_to_json(ws, { raw: false });
    // const jsonData = utils.sheet_to_json(ws, {dateNF: 'dd"/"mm"/"yyyy', raw: false}); //преобразование вида даты
    // jsonData.sort((a, b) => new Date(a['Дата регистрации']) - new Date(b['Дата регистрации'])); //сортировка по дате
    let filterData = [];
    for (let i = 0; i <= jsonData.length - 1; i++) {
      let data = {
        codeMTR: jsonData[i]?.codeMTR,
        numberPartMTR: jsonData[i]?.numberPart,
        nameMTR: jsonData[i]?.nameMTR,
        activity: jsonData[i]?.ukObjectMTR,
        inventoryNumber: jsonData[i]?.numberObjectMTR,
        dimension: jsonData[i]?.sizeMTR,
        amountMTR: jsonData[i]?.sumMTR,
        filial: jsonData[i]?.filialMTR,
        delivery: jsonData[i]?.deliveryMTR,
        note: jsonData[i]?.note,
      }
      filterData.push(data);
    }
    setTableData(filterData);
    setLoad(false);
    setSaveData(false)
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

  // запрос на бекенд для выгрузки всех объектов
  const getActivities = () => {
    api.getActivitiesAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameActivity,
            value: item.nameActivity,
          }
        })
        setDataActivities(formattedDate);
      })
      .catch((err) => console.log(err));
  }

  // запрос на бекенд для выгрузки всех режимов доставки из БД
  const getDeliveriesAll = () => {
    api.getDeliveriesAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameDelivery,
            value: item.nameDelivery,
          }
        })
        setDeliveries(formattedDate)
      })
      .catch((err) => console.log(err));
  }

  // запрос на бекенд для выгрузки всех филиалов из БД
  const getFilialsAll = () => {
    api.getFilialsAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameFilial,
            value: item.nameFilial,
          }
        })
        setFilials(formattedDate)
      })
      .catch((err) => console.log(err));
  }

  // запрос на бекенд для выгрузки всех единиц измерения из БД
  const getDimensionsAll = () => {
    api.getDimensionsAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameDimension,
            value: item.nameDimension,
          }
        })
        setDimensions(formattedDate)
      })
      .catch((err) => console.log(err));
  }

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

  //pass table options to useMaterialReactTable
  const table = useMaterialReactTable({
    columns,
    data: tableApplicationData.length > 1 ? tableApplicationData : tableData,
    // createDisplayMode: 'row',
    // editDisplayMode: 'table',
    enableEditing: true,
    enableColumnPinning: true,
    enableRowNumbers: true,      //автоматическая нумерация строк
    // enableRowSelection: true,    //чекбоксы для строк
    enableRowActions: true,      //баннер для чекбоксов внизу
    enableStickyHeader: true,    //закрепить шапку
    positionActionsColumn: 'last', //доп кнопки в конце строк
    positionToolbarAlertBanner: "bottom",
    muiEditTextFieldProps: { variant: 'outlined' }, //отображение input
    onEditingRowSave: handleEditRow,    // функцию редактирования строки
    enableDensityToggle: false,
    enableColumnActions: false,
    enableSorting: false, //отключение сортировки по столбцам
    localization: MRT_Localization_RU,
    positionCreatingRow: "top",
    // muiTableHeadCellProps: {align: 'center', fontSize: '0.1 rem',  border: '1px solid rgba(224,224,224,1)'}, //выравнивание шапки по центру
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
      columnPinning: { right: ['mrt-row-actions'] }, //закрепить столбцы
      columnVisibility: { codeMTR: false, numberPartMTR: false, activity: false, inventoryNumber: false, }, //скрытие столбцов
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

    muiTableProps: ({
      sx: {
        caption: {
          captionSide: 'top'
        }
      }
    }),
    renderBottomToolbarCustomActions: () => (
      <Box sx={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Button type="primary" onClick={() => { handleSaveDB() }} icon={<SaveOutlined />}>Сохранить</Button>
        {saveData && <span>&nbsp;Данные сохранены</span>}
      </Box>
    ),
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
    getDataOrder(idOrder);
    getDataApplicationId(idApplication);
    // getActivities();
    // getDeliveriesAll();
    // getFilialsAll();
    // getDimensionsAll();
  }, [])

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
          <Text type="success">Движение МТР на основании Распоряжения № {orderData?.id} от {orderData?.createdAt}</Text>
          <Button onClick={handleExportData} icon={<FileExcelOutlined />}>Выгрузить в Excel</Button>
          {/* <Button icon={<DownloadOutlined />}><label htmlFor="fileImport">Импорт из Excel</label></Button> */}
          {fileName && <span>&nbsp;{fileName} загружен</span>}
          <input id="fileImport" type="file" name='file' style={{ display: "none" }} onChange={handleImportData}></input>
        </Header>
        {load ?
          <Spin spinning={load} fullscreen />
          :
          <>
            <MaterialReactTable table={table} />
          </>
        }
        <Footer style={{ textAlign: 'center' }}>
          © {year.getFullYear()}
        </Footer>
        <Modal
          open={isModalOpen}
          title="Выход"
          footer={() => (
            <>
              <Button onClick={handleSaveAndExit}>Да</Button>
              <Button onClick={handleLocationMain}>Нет</Button>
              <Button onClick={handleCancel}>Отмена</Button>
            </>
          )}
        >
          <p>Сохранить информацию по движению МТР?</p>
        </Modal>
      </Layout>
    </>
  )
}

export default CreateApplication;
