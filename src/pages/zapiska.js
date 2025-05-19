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
  Spin,
} from "antd";
import { DownloadOutlined, PlusSquareOutlined } from "@ant-design/icons";
import { api } from "../utils/ApiImportVL06";
import { createOrder } from "../services/store/slices/orderSlice";
import TableZapiska from "../components/tableZapiska/tableZapiska";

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

  //загрузка данных из БД, только не использованных ранее МТР
  const handleLoadData = async (e) => {
    setLoad(true);
    try {
      const data = await api.geMTRFromImportVL06ForZapiski();

      // Преобразуем массив, заменяя "Id" на "key"
      const transformedData = data?.data.map((item, i) => ({
        id: item.id,
        key: i,
        supply: item.supply, // "Поставка"
        factory: item.factory, // "Завод"
        storage: item.storage, // "Склад"
        vacationOfTheMaterial: item.vacationOfTheMaterial, // "Д/Отпуска материала"
        material: item.material, // "Материал"
        party: item.party, // "Партия"
        nameMTR: item.nameMTR, // "Название"
        basic: item.basic, // "Базовая ЕИ" → dimension
        supplyVolume: item.supplyVolume, // "Объем поставки" → amountMTR
        address: item.address, // "Имя получателя материала" → filial
        created: item.created, // "Создал" → note
      }));

      setTableData(transformedData);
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
      label: "Создать",
      children: (
        <>
          <Space
            direction="horizontal"
            size="small"
            style={{ display: "flex" }}
          >
            <Button
              icon={<DownloadOutlined />}
              size="small"
              onClick={handleLoadData}
            >
              Загрузить...
            </Button>
          </Space>

          {load ? (
            <Spin spinning={load} fullscreen />
          ) : tableData && tableData.length > 0 ? (
            <TableZapiska initialData={tableData} setData={setTableData} />
          ) : (
            <p>
              Данные отсутствуют. Нажмите кнопку "Загрузить" будут загружены
              данных ранее импортированные из формы VL-06, причем ранее
              использованные МТР в других служебных записках в данных список не
              попадут.
            </p>
          )}
        </>
      ),
    },
  ];

  return (
    <>
      <Divider orientation="left">Служебные записки</Divider>
      <Tabs defaultActiveKey="1" type="card" items={items} />
    </>
  );
};

export default Zapiska;
