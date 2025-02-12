import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Divider,
  Button,
  Form,
  Space,
  Table,
  Tabs,
  Typography,
  Spin,
} from "antd";
import { DownloadOutlined, PlusSquareOutlined } from "@ant-design/icons";
import { v4 as uuidv4 } from "uuid";
import { read, utils, } from "xlsx";
import { api } from "../utils/ApiDirectories";
import { apiZapiski } from "../utils/ApiZapiski";
import { createOrder } from "../services/store/slices/orderSlice";
import TableZapiska from "../components/tableZapiska/tableZapiska";

const { Text } = Typography;

const Zapiska = () => {
  const [form] = Form.useForm(); //встроенный хук ANTD для формы при добавленнии служебной записки
  const [orders, setOrders] = useState([]); //распоряжения
  const [regions, setRegions] = useState([]); //регионы
  const [storages, setStorages] = useState([]); //склады
  const [load, setLoad] = useState(false); //загрузка
  const [fileName, setFileName] = useState(); //файл импорта
  const [tableData, setTableData] = useState([]); //данные из таблицы
  const [saveData, setSaveData] = useState(false); //вывод сообщения о том, что данные сохранены в БД
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const count = useSelector((state) => state.orders.value);

  const columns = [
    {
      title: "№",
      dataIndex: "number",
      key: "number",
    },
    {
      title: "Служебная записка",
      dataIndex: "numberOrder",
      key: "numberOrder",
    },
    {
      title: "Исполнитель",
      dataIndex: "author",
      key: "author",
    },
    {
      title: "Операции",
      key: "action",
      render: (_, record) => (
        <Space size="middle">
          <NavLink to={`/order/${record.idOrder}`}>Просмотр</NavLink>
          <NavLink to={`/order/${record.idOrder}`}>Удалить</NavLink>
          <NavLink to={`/order/${record.idOrder}`}>Распечатать</NavLink>
        </Space>
      ),
    },
  ];

  // вывод ошибок в консоль в случае пустых input,
  // но тут кнопка не активна пока не будет заполнены все input
  const onFinishFailed = (errorInfo) => {
    console.error("Failed", errorInfo);
  };

  // запрос к бекенду для создания новой служебной записки
  const onFinish = useCallback((values) => {
    apiZapiski
      .getOrders()
      .then((res) => {
        //запрос на проверку номера новой служебной записки, для исключения дублей
      })
      .then((res) => {
        apiZapiski.createOrder(values).then((res) => {
          dispatch(createOrder(res));
          navigate(`/order/${res.id}`);
          // getActivities();
        });
      });
  }, []);

  const handleCreateZapiska = () => {
    console.log("create zapiska");
    navigate("/createZapiska");
  };

  const onChange = (key) => {
    console.log(key);
  };

  //импорт из Excel
  const handleImportData = async (e) => {
    setLoad(true);
    const file = e.target.files[0];
    setFileName(file.name);
    try {
      // Чтение файла
      const data = await file.arrayBuffer();
      const wb = read(data, { cellText: false, cellDates: true });
      const ws = wb.Sheets[wb.SheetNames[0]];

      // Преобразование данных из Excel в JSON
      const jsonData = utils.sheet_to_json(ws, { raw: false });

      // Маппинг колонок на свойства объекта
      let filterData = jsonData.map((row, i) => ({
        key: i,
        supply: row["Поставка"], // "Поставка"
        factory: row["Завод"], // "Завод"
        storage: row["Склад"], // "Склад"
        vacationOfTheMaterial: row["Д/Отпуска материала"], // "Д/Отпуска материала"
        material: row["Материал"], // "Материал"
        party: row["Партия"], // "Партия"
        nameMTR: row["Название"], // "Название"
        basic: row["Базовая ЕИ"], // "Базовая ЕИ" → dimension
        supplyVolume: row["Объем поставки"], // "Объем поставки" → amountMTR
        address: row["Имя получателя материала"], // "Имя получателя материала" → filial
        created: row["Создал"], // "Создал" → note
      }));

      setTableData(filterData);
    } catch (error) {
      console.error("Ошибка при импорте данных:", error);
    } finally {
      setLoad(false);
      setSaveData(false);
    }
    // const jsonData = utils.sheet_to_json(ws, {dateNF: 'dd"/"mm"/"yyyy', raw: false}); //преобразование вида даты
    // jsonData.sort((a, b) => new Date(a['Дата регистрации']) - new Date(b['Дата регистрации'])); //сортировка по дате
  };

  const items = [
    {
      key: "1",
      label: "Реестр",
      children: (
        <Form
          form={form}
          name="createOrder"
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 14 }}
          style={{ maxWidth: 600 }}
          initialValues={{ remember: true }}
          autoComplete="off"
        >
          <Table columns={columns} dataSource={orders} />
        </Form>
      ),
    },
    {
      key: "2",
      label: "Импорт",
      children: (
        <>
          <Space direction="horizontal" size="small" style={{ display: "flex" }}>
            <Button icon={<DownloadOutlined />} size="small">
              <label htmlFor="fileImport">Импортировать из VL-06</label>
            </Button>
            <Button
              type="primary"
              icon={<PlusSquareOutlined />}
              size="small"
              onClick={handleCreateZapiska}
            >
              Добавить в базу
            </Button>
            {fileName && (
              <span>
                &nbsp;{fileName} загружен. <Text type="success">Добавлено {tableData?.length || 0} МТР</Text>
              </span>
            )}
            <input
              id="fileImport"
              type="file"
              name="file"
              style={{ display: "none" }}
              onChange={handleImportData}
            />
          </Space>

          {load ? (
            <Spin spinning={load} fullscreen />
          ) : tableData && tableData.length > 0 ? (
            <TableZapiska initialData={tableData} setData={setTableData} />
          ) : (
            <p>Данные отсутствуют. Загрузите файл для импорта.</p>
          )}
        </>
      ),
    },
  ];

  useEffect(() => {

  }, []);

  console.log("tableData", tableData);
  return (
    <>
      <Divider orientation="left">Служебные записки</Divider>
      <Tabs defaultActiveKey="1" type="card" items={items} />
    </>
  );
};

export default Zapiska;
