import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';
import MuiMenuItem from '@mui/material/MenuItem';
import { styled } from '@mui/material/styles';
import DeleteIcon from '@mui/icons-material/Delete';
import { DownloadOutlined, FileExcelOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { read, utils, writeFile } from 'xlsx';
import Box from '@mui/material/Box';
import { Button, Modal, Spin, Layout, Typography } from "antd";
import { api } from '../utils/ApiDirectories';
import { apiTable } from '../utils/ApiTableOrder';
import { api as apiOrder } from '../utils/ApiOrders';

const { Header, Footer } = Layout;
const { Text } = Typography;

const MenuItem = styled(MuiMenuItem)({
  display: 'flex',
  gap: '0.75rem',
});
const year = new Date();

const CreateOrder = () => {
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [deliveries, setDeliveries] = useState([]); //режимы доставки
  const [filials, setFilials] = useState([]); //филиалы
  const [dimensions, setDimensions] = useState([]); //единицы измерений
  const [tableData, setTableData] = useState([]) //даттые из таблицы
  const [saveData, setSaveData] = useState(false); //вывод сообщения о том, что данные сохранены в БД
  const [load, setLoad] = useState(false);
  const [fileName, setFileName] = useState() //файл импорта
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно
  const [orderData, setOrderData] = useState({});
  // const orderData = useSelector((state) => state.orders.orderName);

  const navigate = useNavigate();
  const { idOrder } = useParams();

  const getDataOrder = (idOrder) => {
    setLoad(true);
    apiOrder.getOrderById(idOrder)
      .then(res => {
        setOrderData(res);
        apiTable.getTableOrder(idOrder)
          .then(res => {
            setTableData(res);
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

    //добавление каждому объекту id распоряжения
    tableData.map((item) => {
      item.order = idOrder;
    })

    let patchData = tableData.filter(item => item.id);
    let updateData = tableData.filter(item => !item.id);

    try {
      const promises = [
        ...patchData.map(item => apiTable.patchTableOrder(item)),
        ...updateData.map(item => apiTable.createTableOrder(item))
      ];

      await Promise.all(promises);

      setFileName(false);
      setLoad(false);
      setSaveData(true);
    } catch (error) {
      console.log(error);
    }
  };

  //удаление строки
  const deleteRow = (row) => {
    const data = { id: row.id };
    apiTable.deleteTableOrder(data)
      .then(res => {
        // console.log('delete row', res)
        // const result = tableData.filter((item, index) => index !== Number(row.id));
        // setTableData([...result]);
      })
      .catch((err) => console.log(err));
  }

  //удаление выбранных строк
  // const deleteSelectedRow = (row) => {
  //   console.log("Доработать удаление выбранных строк", row);
  //   const result = tableData.filter((item, index) => index !== Number(row.id));
  //   setTableData([...result]);
  //   setSaveData(false)
  // }

  //удаление выбранных строк
  function deleteSelectRow (data) {
    console.log('test', data);
    // data.map((item) => {
    //   const result = tableData.filter((item, index) => index !== Number(item.id));
    //   setTableData([...result]);
    // })
    // const result = tableData.filter((item, index) => index !== Number(item.id));
    // setTableData([...result]);
  }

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

  function goBack() {
    setIsModalOpen(false);
    navigate(-1);
  }

  //открыть модальное окно при выходе
  const showModal = () => {
    setIsModalOpen(true);
  };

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
        // enableHiding: false, //disable a feature for this column
      },
      {
        accessorKey: 'numberPartMTR',
        header: 'Номер партии'
      },
      {
        accessorKey: 'nameMTR',
        header: 'Наименование МТР'
      },
      {
        accessorKey: 'activity',
        editSelectOptions: dataActivities,
        editVariant: 'select',
        header: 'Объект',
        muiEditTextFieldProps: {
          required: true,
          type: 'select',
          variant: 'outlined',
        },
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'inventoryNumber',
        header: 'Инвентарный номер объекта'
      },
      {
        accessorKey: 'dimension',
        editSelectOptions: dimensions,
        editVariant: 'select',

        header: 'Ед.изм.',
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'amountMTR',
        header: 'Кол-во',
        grow: false,
        size: 50,
      },
      {
        accessorKey: 'filial',
        editSelectOptions: filials,
        editVariant: 'select',
        header: 'Филиал',
      },
      {
        accessorKey: 'delivery',
        editSelectOptions: deliveries,
        editVariant: 'select',
        header: 'Режим доставки МТР'
      },
      {
        accessorKey: 'note',
        header: 'Примечание'
      },
      // {
      //   accessorFn: (originalRow) => parseInt(originalRow.age), //alternate way
      //   id: 'age', //id required if you use accessorFn instead of accessorKey
      //   header: 'Age',
      //   // Header: <i style={{ color: 'red' }}>Age</i>, //optional custom markup
      //   // Cell: ({ cell }) => <i>{cell.getValue().toLocaleString()}</i>, //optional custom cell render
      // },
    ],
    [dataActivities, deliveries, dimensions, filials],
  );

  //pass table options to useMaterialReactTable
  const table = useMaterialReactTable({
    columns,
    data: tableData, //must be memoized or stable (useState, useMemo, defined outside of this component, etc.)
    // createDisplayMode: 'row',
    // editDisplayMode: 'table',
    enableEditing: true,
    enableColumnPinning: true,
    enableRowNumbers: true,      //автоматическая нумерация строк
    enableRowSelection: true,    //чекбоксы для строк
    enableRowActions: true,      //баннер для чекбоксов внизу
    enableStickyHeader: true,    //закрепить шапку
    positionActionsColumn: 'last', //доп кнопки в конце строк
    positionToolbarAlertBanner: "bottom",
    muiEditTextFieldProps: { variant: 'outlined' }, //отображение input
    onCreatingRowSave: handleSaveNewRow, // функцию добавления строки
    onEditingRowSave: handleEditRow,    // функцию редактирования строки
    enableDensityToggle: false,
    enableColumnActions: false,
    enableSorting: false, //отключение сортировки по столбцам
    localization: MRT_Localization_RU,
    positionCreatingRow: "top",
    initialState: {
      columnPinning: { right: ['mrt-row-actions'] },
      density: 'compact',
      pagination: { pageIndex: 0, pageSize: 10 },
    },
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
    renderRowActionMenuItems: ({
      closeMenu,
      row
    }) => ([
      <MenuItem key={1} onClick={() => {
        // console.info('Удалить', row);
        deleteRow(row);
        closeMenu();
      }}>
        <DeleteIcon /> Удалить
      </MenuItem>]),

    renderToolbarAlertBannerContent: ({table}) =>
    <Box sx={{
      display: 'flex',
      gap: '6px'
    }}>
      <Button color="error" variant="contained" onClick={deleteSelectRow(table.getSelectedRowModel().rows)} >
        Удалить выбранные строки
      </Button>
    </Box>,

    muiTableProps: ({
      sx: {
        caption: {
          captionSide: 'top'
        }
      }
    }),

    // renderCaption: (() =>
    //   <>
    //     <Button color="success" onClick={() => { handleSaveDB() }} icon={<SaveOutlined />}>Сохранить</Button>
    //     {fileName && <span>&nbsp;{fileName} загружен</span>}
    //     {saveData && <span>&nbsp;Данные сохранены</span>}
    //   </>
    // ),

    // onCreatingRowCancel: () => setValidationErrors({}),
    // renderRowActions: ({ row }) => (
    //   <Box sx={{ display: 'flex', gap: '1rem' }}>
    //     <Tooltip title="Delete">
    //       <IconButton color="error" onClick={() => openDeleteConfirmModal(row)}>
    //         <DeleteIcon />
    //       </IconButton>
    //     </Tooltip>
    //   </Box>
    // ),
    renderBottomToolbarCustomActions: () => (
      <Box sx={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Button type="primary" onClick={() => { handleSaveDB() }} icon={<SaveOutlined />}>Сохранить</Button>
        {saveData && <span>&nbsp;Данные сохранены</span>}
      </Box>
    ),
    renderTopToolbarCustomActions: ({ table }) => (
      <>
        <Box
          sx={{
            display: 'flex',
            gap: '16px',
            padding: '8px',
            flexWrap: 'wrap',
          }}
        >
          <Button onClick={() => table.setCreatingRow(true)} icon={<PlusOutlined />}>Добавить строку</Button>
        </Box>
      </>
    ),
  });

  //note: you can also pass table options as props directly to <MaterialReactTable /> instead of using useMaterialReactTable
  //but the useMaterialReactTable hook will be the most recommended way to define table options

  useEffect(() => {
    getDataOrder(idOrder);
    getActivities();
    getDeliveriesAll();
    getFilialsAll();
    getDimensionsAll();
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
          <Text type="success">Распоряжение № {orderData?.id} от {orderData?.createdAt}</Text>
          <Button onClick={handleExportData} icon={<FileExcelOutlined />}>Выгрузить в Excel</Button>
          <Button icon={<DownloadOutlined />}><label htmlFor="fileImport">Импорт из Excel</label></Button>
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
          onOk={goBack}
          onCancel={handleCancel}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <Button onClick={handleSaveDB}>Да</Button>
              <Button onClick={handleSaveDB}>Нет</Button>
              <Button onClick={handleSaveDB}>Отмена</Button>
              <CancelBtn closable='true' />
              {/* <OkBtn /> */}
            </>
          )}
        >
          <p>Сохранить Распоряжение?</p>
        </Modal>
      </Layout>
    </>
  )
}

export default CreateOrder;
