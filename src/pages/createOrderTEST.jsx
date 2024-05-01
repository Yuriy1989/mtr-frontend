import { useEffect, useState } from 'react';
import { read, utils, writeFile } from 'xlsx';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';
import DeleteIcon from '@mui/icons-material/Delete';
import { DownloadOutlined, FileExcelOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { MaterialReactTable } from 'material-react-table';
import MuiMenuItem from '@mui/material/MenuItem';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import { api } from '../utils/ApiDirectories';
import { apiTable } from '../utils/ApiTableOrder';
import { Button, Modal, Spin, Layout, Typography } from "antd";
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import OrderTable from '../components/orderTable/orderTable';
const { Header, Footer } = Layout;
const { Text } = Typography;

const CreateOrderTEST = () => {
  const navigate = useNavigate();
  const { idOrder } = useParams();
  // const [idOrder, setOdOrder] = useState();
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [deliveries, setDeliveries] = useState([]); //режимы доставки
  const [filials, setFilials] = useState([]); //филиалы
  const [dimensions, setDimensions] = useState([]); //единицы измерений
  const [fileName, setFileName] = useState() //файл импорта
  const [tableData, setTableData] = useState([]) //даттые из таблицы
  const [load, setLoad] = useState(false);
  const [saveData, setSaveData] = useState(false); //вывод сообщения о том, что данные сохранены в БД
  const orderData = useSelector((state) => state.orders.orderName);

  const MenuItem = styled(MuiMenuItem)({
    display: 'flex',
    gap: '0.75rem',
  });
  const year = new Date();

  const getDataOrder = (idOrder) => {
    setLoad(true);
    // console.log('idOrder', idOrder);
    apiTable.getTableOrder(idOrder)
      .then(res => {
        console.log('res===', res);
        setTableData(res);
        setLoad(false);
      })
    // console.log('tableData', tableData);
  }

  const handleSaveDB = () => {
    setLoad(true);
    console.log('tableData', tableData);
    console.log('dataActivities', dataActivities);
    apiTable.createTableOrder(tableData)
      .then(res => {
        console.log(res);
        setFileName(false);
        setLoad(false);
        setSaveData(true);
      })
  };

  const handleSaveRow = ({
    exitEditingMode,
    row,
    values
  }) => {
    tableData[row.index] = values;
    setTableData([...tableData]);
    setSaveData(false);
    exitEditingMode();
  };

  const handleSaveNewRow = ({
    table,
    values
  }) => {
    const result = [values, ...tableData];
    setTableData([...result]);
    table.setCreatingRow(null);
    setSaveData(false)
  };

  const deleteRow = (row) => {
    const result = tableData.filter((item, index) => index !== Number(row.id));
    setTableData([...result]);
    setSaveData(false)
  }

  const deleteSelectedRow = (row) => {
    console.log("Доработать удаление выбранных строк", row);
    const result = tableData.filter((item, index) => index !== Number(row.id));
    setTableData([...result]);
    setSaveData(false)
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
        nameActivity: jsonData[i]?.ukObjectMTR,
        inventoryNumber: jsonData[i]?.numberObjectMTR,
        nameDimension: jsonData[i]?.sizeMTR,
        amountMTR: jsonData[i]?.sumMTR,
        nameFilial: jsonData[i]?.filialMTR,
        nameDelivery: jsonData[i]?.deliveryMTR,
        note: jsonData[i]?.note,
      }
      filterData.push(data);
    }
    setTableData(filterData);
    setLoad(false);
    setSaveData(false)
  }

  // запрос на бекенд для выгрузки всех режимов доставки из БД
  const getActivities = () => {
    api.getActivitiesAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameActivity,
            value: item.id,
          }
        })
        setDataActivities(formattedDate);
      })
      .catch((err) => console.log(err));
  }

  const getDeliveriesAll = () => {
    api.getDeliveriesAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameDelivery,
            value: item.id,
          }
        })
        setDeliveries(formattedDate)
      })
      .catch((err) => console.log(err));
  }

  const getFilialsAll = () => {
    api.getFilialsAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            label: item.nameFilial,
            value: item.id,
          }
        })
        setFilials(formattedDate)
      })
      .catch((err) => console.log(err));
  }

  const getDimensionsAll = () => {
    api.getDimensionsAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            label: item.nameDimension,
            value: item.id,
          }
        })
        setDimensions(formattedDate)
      })
      .catch((err) => console.log(err));
  }

  function goBack() {
    setIsModalOpen(false);
    navigate(-1);
  }

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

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
            alignItems: 'center',
          }}
        >
          <Button type="primary" onClick={showModal} >Выход</Button>
          <Text type="success">Распоряжение № {orderData.id} от {orderData.createdAt}</Text>
        </Header>
        {load ?
          <Spin spinning={load} fullscreen />
          :
          <>
            <MaterialReactTable
              columns={[
                {
                  accessorKey: 'codeMTR',
                  header: 'Код МТР',
                  grow: false,
                }, {
                  accessorKey: 'numberPartMTR',
                  header: 'Номер партии'
                }, {
                  accessorKey: 'nameMTR',
                  header: 'Наименование МТР'
                }, {
                  accessorKey: 'nameActivity',
                  editSelectOptions: dataActivities,
                  editVariant: 'select',
                  header: 'Объект'
                }, {
                  accessorKey: 'inventoryNumber',
                  header: 'Инвентарный номер объекта'
                }, {
                  accessorKey: 'nameDimension',
                  editSelectOptions: dimensions,
                  editVariant: 'select',
                  header: 'Ед.изм.'
                }, {
                  accessorKey: 'amountMTR',
                  header: 'Кол-во'
                }, {
                  accessorKey: 'nameFilial',
                  editSelectOptions: filials,
                  editVariant: 'select',
                  header: 'Филиал'
                }, {
                  accessorKey: 'nameDelivery',
                  editSelectOptions: deliveries,
                  editVariant: 'select',
                  header: 'Режим доставки МТР'
                }, {
                  accessorKey: 'note',
                  header: 'Примечание'
                },
              ]}
              createDisplayMode="row"
              data={tableData}
              editDisplayMode="row"
              enableEditing
              enableColumnPinning
              enableRowNumbers      //автоматическая нумерация строк
              enableRowSelection    //чекбоксы для строк
              enableRowActions      //баннер для чекбоксов внизу
              enableStickyHeader    //закрепить шапку
              positionActionsColumn="last"
              positionToolbarAlertBanner="bottom"
              muiEditTextFieldProps={{ variant: 'outlined' }}
              onCreatingRowSave={handleSaveNewRow} // функцию добавления строки
              onEditingRowSave={handleSaveRow}    // функцию редактирования строки
              positionCreatingRow="top"
              renderTopToolbarCustomActions={({ table }) => (
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '16px',
                      padding: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <Button onClick={handleExportData} icon={<FileExcelOutlined />}>Выгрузить в Excel</Button>
                    <Button icon={<DownloadOutlined />}><label htmlFor="fileImport">Импорт из Excel</label></Button>
                    <input id="fileImport" type="file" name='file' style={{ display: "none" }} onChange={handleImportData}></input>
                    <Button onClick={() => table.setCreatingRow(true)} icon={<PlusOutlined />}>Добавить строку</Button>
                  </Box>
                </>
              )}
              // enableTopToolbar={false}
              enableDensityToggle={false}
              enableColumnActions={false}
              enableSorting={false} //отключение сортировки по столбцам
              localization={MRT_Localization_RU}
              initialState={{
                columnPinning: {
                  right: ['Операции']
                },
                RowNumbers: { size: 1500 },
                density: 'compact',
                pagination: {
                  pageIndex: 0,
                  pageSize: 10
                },
                showGlobalFilter: true
              }}
              renderRowActionMenuItems={({
                  closeMenu,
                  row
                }) => [
                    <MenuItem key={1} onClick={() => {
                      console.info('Удалить', row);
                      deleteRow(row);
                      closeMenu();
                    }}>
                      <DeleteIcon /> Удалить
                    </MenuItem>]
              }
              renderToolbarAlertBannerContent={() =>
                <Box sx={{
                  display: 'flex',
                  gap: '6px'
                }}>
                  <Button color="error" variant="contained" onClick={deleteSelectedRow}>
                    Удалить выбранные строки
                  </Button>
                </Box>
              }
              muiTableProps={{
                sx: {
                  caption: {
                    captionSide: 'top'
                  }
                }
              }}
              renderCaption={() =>
                <>
                  <Button color="success" onClick={() => { handleSaveDB() }} icon={<SaveOutlined />}>Сохранить</Button>
                  {fileName && <span>&nbsp;{fileName} загружен</span>}
                  {saveData && <span>&nbsp;Данные сохранены</span>}
                </>
              }
            />
            {tableData ? <OrderTable data = {tableData} /> : <p>error</p>}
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
              <Button onClick={handleSaveDB}>Сохранить</Button>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <p>Необходимо сохранить Распоряжение?</p>
        </Modal>
      </Layout>
    </>
  );
};

export default CreateOrderTEST;
