import { useState } from "react";
import { Divider, Button, Space, Typography, Spin, Tabs, message } from "antd";
import { DownloadOutlined, PlusSquareOutlined } from "@ant-design/icons";
import { read, utils } from "xlsx";
import { api as apiImportVL06 } from "../utils/ApiImportVL06";
import ImportTableVL06 from "../components/importTableVL06/importTableVL06";
import TableVl06 from "../components/tableVl06/tableVl06";
import { normalizeStatus } from "../constants/status";

const { Text } = Typography;

const ImportVL06 = () => {
  const [load, setLoad] = useState(false); //загрузка
  const [fileName, setFileName] = useState(); //файл импорта
  const [tableData, setTableData] = useState([]); //данные из импортированных таблиц
  const [dataDB, setDataDB] = useState([]); //данные из БД
  const [messageApi, contextHolder] = message.useMessage(); //сообщения об успешности сохранения данных в БД
  const [messageArray, setMessageArray] = useState(); //сообщения об успешности сохранения кол-ва данных в БД
  const key = "updatable";

  // запрос к бекенду для импорта данных в БД
  const onImportVL06 = async () => {
    setLoad(true);
    try {
      const res = await apiImportVL06.createMTRFromImportVL06(tableData);
      setMessageArray(res?.data.length);
      messageApi.success("Данные успешно сохранены!");
      setTableData([]);
    } catch (error) {
      console.error("Ошибка загрузки данных из БД!:", error);
      messageApi.error(error.message || "Ошибка сохранения данных");
    } finally {
      setLoad(false);
    }
  };

  // выгрузка данных из БД
  const handleGetDataFromImport = async () => {
    setLoad(true);
    try {
      const data = await apiImportVL06.getMTRFromImportVL06ForZapiski();

      // Маппинг колонок на свойства объекта
      let filterData = data?.data.map((row, i) => ({
        key: i,
        id: row.id,
        supply: row.supply, // "Поставка"
        factory: row.factory, // "Завод"
        storage: row.storage, // "Склад"
        vacationOfTheMaterial: row.vacationOfTheMaterial, // "Д/Отпуска материала"
        material: row.material, // "Материал"
        party: row.party, // "Партия"
        nameMTR: row.nameMTR, // "Название"
        basic: row.basic, // "Базовая ЕИ" → dimension
        supplyVolume: row.supplyVolume, // "Объем поставки" → amountMTR
        address: row.address, // "Имя получателя материала" → filial
        created: row.created, // "Создал" → note
        // zapiska: zapiskiMap.get(row.id) || null, // Добавляем zapiska, если есть совпадение
        status: normalizeStatus(row.status),
      }));

      setDataDB(filterData);

      messageApi.open({
        key,
        type: "success",
        content: "Данные успешно загружены!",
        duration: 2,
      });
    } catch (error) {
      messageApi.open({
        key,
        type: "error",
        content: "Ошибка загрузки данных из БД!",
        duration: 2,
      });
      console.error("Ошибка загрузки данных из БД:", error);
    } finally {
      setLoad(false);
    }
  };

  //импорт из Excel
  const handleImportData = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoad(true);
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
        status: 10, // по умолчанию "Новая"
      }));

      setTableData(filterData);
    } catch (error) {
      console.error("Ошибка при импорте данных:", error);
      messageApi.error("Ошибка при импорте данных");
      setTableData([]);
    } finally {
      setLoad(false);
      e.target.value = "";
    }
  };

  const items = [
    {
      key: "1",
      label: "Реестр",
      children: (
        <>
          <Space style={{ marginTop: 16 }}>
            <Button
              size="small"
              type="primary"
              ghost
              onClick={handleGetDataFromImport}
            >
              Загрузить данные
            </Button>
          </Space>
          <TableVl06 initialData={dataDB} />
        </>
      ),
    },
    {
      key: "2",
      label: "Импорт",
      children: (
        <>
          <Space
            direction="horizontal"
            size="small"
            style={{ display: "flex" }}
          >
            <Button icon={<DownloadOutlined />} size="small">
              <label htmlFor="fileImport">Импортировать из VL-06</label>
            </Button>
            <Button
              type="primary"
              icon={<PlusSquareOutlined />}
              size="small"
              onClick={onImportVL06}
              disabled={tableData.length < 1}
            >
              Загрузить в базу данных
            </Button>
            {fileName && (
              <span>
                &nbsp;{fileName} загружен.{" "}
                <Text type="success">Добавлено {messageArray || 0} МТР</Text>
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
            <ImportTableVL06 initialData={tableData} setData={setTableData} />
          ) : (
            <p>Данные отсутствуют. Загрузите файл для импорта.</p>
          )}
        </>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <Divider orientation="left">Работа с формой VL-06 из ИУС ПТ</Divider>
      <Tabs defaultActiveKey="1" type="card" items={items} />
    </>
  );
};

export default ImportVL06;
