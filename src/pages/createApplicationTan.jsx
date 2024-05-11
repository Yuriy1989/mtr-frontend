import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { read, utils, writeFile } from 'xlsx';

import { Button, Modal, Spin, Layout, Typography } from "antd";
import { FileExcelOutlined, SaveOutlined } from '@ant-design/icons';

import { api } from '../utils/ApiDirectories';
import { apiTable } from '../utils/ApiTableOrder';
import { api as apiOrder } from '../utils/ApiOrders';
import TableApplication from '../components/tableApplication/tableApplication';
import { ChakraProvider } from '@chakra-ui/react';
import theme from '../theme/theme';

import { Box, Heading } from '@chakra-ui/react';

const { Header, Footer } = Layout;
const { Text } = Typography;

const year = new Date();

const CreateApplicationTan = () => {
  const [tableData, setTableData] = useState([]) //данные из таблицы
  const [orderData, setOrderData] = useState({});
  const [fileName, setFileName] = useState() //файл импорта
  const [saveData, setSaveData] = useState(false); //вывод сообщения о том, что данные сохранены в БД

  const [load, setLoad] = useState(false); //загрузка
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно

  const navigate = useNavigate();
  // const { idApplication } = useParams();
  const { state } = useLocation();

  // console.log('state', state);
  const idOrder = state.key;

  //запрос к БД на выгрузку всех МТР из распоряжения
  const getDataOrder = (idOrder) => {
    setLoad(true);
    apiOrder.getOrderById(idOrder)
      .then(res => {
        setOrderData(res);
        apiTable.getTableOrder(idOrder)
          .then(res => {
            setTableData(res);
            // console.log('res', res);
            setLoad(false);
          })
      })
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

        getDataOrder(idOrder);

        setFileName(false);
        setLoad(false);
        setSaveData(true);
      } catch (error) {
        console.log(error);
      }
    };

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

  useEffect(() => {
    getDataOrder(idOrder);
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
          <Text type="success">Приложение на основании Распоряжения № {orderData?.id} от {orderData?.createdAt}</Text>
          <Button onClick={handleExportData} icon={<FileExcelOutlined />}>Выгрузить в Excel</Button>
          {/* <input id="fileImport" type="file" name='file' style={{ display: "none" }} onChange={handleImportData}></input> */}
        </Header>
        {load ?
          <Spin spinning={load} fullscreen />
          :
          <>
            <ChakraProvider theme={theme}>
              <Box maxW={1000} mx="auto" px={6} pt={2} fontSize="sm">
                {/* <Heading mb={10}>TanStack Table</Heading> */}
                {tableData.length>2 && <TableApplication datasTable={ tableData } /> }
              </Box>
            </ChakraProvider>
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
          <p>Сохранить информацию по приложению?</p>
        </Modal>
      </Layout>
    </>
  )
}

export default CreateApplicationTan;