import { useState, useRef, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Table,
  Button,
  Modal,
  Input,
  Space,
  Layout,
  Checkbox,
  Spin,
  App,
  Tag,
} from "antd";
import {
  DeleteOutlined,
  FileExcelOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import Highlighter from "react-highlight-words";
import { handleExportToExcel } from "../utils/export/handleExportToExcelZapiski";
import { api as apiMtrList } from "../utils/ApiMtrList";
import { api as apiZapiska } from "../utils/ApiZapiski";
import { api as apiRegions } from "../utils/ApiDirectories";
import { api as apiVl06 } from "../utils/ApiImportVL06";
import { STATUS_FOR_ZAPISKA, statusColor } from "../constants/status";

const { Header, Content, Footer } = Layout;

const CreateZapiskaFromImport = () => {
  const location = useLocation();
  const updatedData = location.state?.selectedData || []; // Получение данных из state
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [tableData, setTableData] = useState(updatedData); // Управляем состоянием данных таблицы
  const [currentPage, setCurrentPage] = useState(1); // Текущая страница
  const [pageSize, setPageSize] = useState(10); // Размер страницы
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно
  const [isModalOpenForSave, setIsModalOpenForSave] = useState(false); //модульное окно для сохранения
  const [load, setLoad] = useState(false); //загрузка
  const [searchText, setSearchText] = useState("");
  const [searchedColumn, setSearchedColumn] = useState("");
  const [region, setRegions] = useState(null); // Участок
  const searchInput = useRef(null);
  const { message } = App.useApp(); // контекстный message

  const navigate = useNavigate();
  const user = useSelector((state) => state.users.userData);
  const year = new Date();

  // статус служебки на этой странице (после сохранения она создаётся со статусом 20)
  const ZAPISKA_PLANNED_STATUS = 20;
  const zapStatusLabel =
    STATUS_FOR_ZAPISKA[ZAPISKA_PLANNED_STATUS] ||
    `Статус ${ZAPISKA_PLANNED_STATUS}`;
  const zapStatusColor = statusColor(ZAPISKA_PLANNED_STATUS);

  // суммарный объём
  const totalVolume = useMemo(
    () =>
      (tableData || []).reduce(
        (sum, r) => sum + (Number(r.supplyVolume) || 0),
        0
      ),
    [tableData]
  );

  // по текущему набору storage-кодов собираем id регионов
  const calcRegionIdsForCurrentTable = () => {
    if (!region) return [];
    const storages = Array.from(
      new Set((tableData || []).map((r) => r.storage).filter(Boolean))
    );
    const ids = new Set();
    storages.forEach((st) => {
      const found = region.find((rg) => (rg.codeRegion || []).includes(st));
      if (found?.id) ids.add(found.id);
    });
    return Array.from(ids);
  };

  const deliveryRegions = useMemo(() => {
    if (!region) return { names: [], unknownCodes: [] };

    // Все коды складов, которые сейчас присутствуют в таблице
    const storageCodes = Array.from(
      new Set((tableData || []).map((r) => r.storage).filter(Boolean))
    );

    const namesSet = new Set();
    const unknown = [];

    storageCodes.forEach((code) => {
      const found = region.find((rg) => (rg.codeRegion || []).includes(code));
      if (found) {
        namesSet.add(found.nameRegion);
      } else {
        unknown.push(code); // код склада не найден ни в одном регионе
      }
    });

    return { names: Array.from(namesSet), unknownCodes: unknown };
  }, [tableData, region]);

  const getColumnSearchProps = (dataIndex) => ({
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
      close,
    }) => {
      const placeholders = {
        nameMTR: "названию",
        address: "адресу",
        supply: "поставке",
        factory: "заводу",
        storage: "складу",
        material: "материалу",
        party: "партии",
        basic: "базовой ЕИ",
        supplyVolume: "объему поставки",
        created: "создателю",
      };

      const placeholder = placeholders[dataIndex] || "значению";

      return (
        <div
          style={{
            padding: 8,
          }}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <Input
            ref={searchInput}
            placeholder={`Поиск по ${placeholder}`}
            value={selectedKeys[0]}
            onChange={(e) =>
              setSelectedKeys(e.target.value ? [e.target.value] : [])
            }
            onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
            style={{
              marginBottom: 8,
              display: "block",
            }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
              icon={<SearchOutlined />}
              size="small"
              style={{
                width: 90,
              }}
            >
              Поиск
            </Button>
            <Button
              onClick={() => {
                clearFilters && clearFilters();
                setSelectedKeys([]);
                setSearchText("");
                confirm({ closeDropdown: true });
              }}
              size="small"
              style={{
                width: 90,
              }}
            >
              Сброс
            </Button>
            <Button
              type="link"
              size="small"
              onClick={() => {
                close();
              }}
            >
              Закрыть
            </Button>
          </Space>
        </div>
      );
    },
    filterIcon: (filtered) => (
      <SearchOutlined
        style={{
          color: filtered ? "#1677ff" : undefined,
        }}
      />
    ),
    onFilter: (value, record) =>
      (record[dataIndex] || "")
        .toString()
        .toLowerCase()
        .includes(value.toLowerCase()),
    filterDropdownProps: {
      onOpenChange(open) {
        if (open) {
          setTimeout(() => searchInput.current?.select(), 100);
        }
      },
    },
    render: (text) =>
      searchedColumn === dataIndex ? (
        <Highlighter
          highlightStyle={{
            backgroundColor: "#ffc069",
            padding: 0,
          }}
          searchWords={[searchText]}
          autoEscape
          textToHighlight={text ? text.toString() : ""}
        />
      ) : (
        text
      ),
  });

  const columns = [
    {
      title: "№",
      dataIndex: "index",
      key: "index",
      width: 20,
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1, // Сквозная нумерация строк
      fixed: "left",
    },
    {
      title: "Действия",
      key: "actions",
      fixed: "left",
      width: 70,
      render: (_, record) => {
        const isSelected = selectedRowKeys.includes(record.key);
        return (
          <Space>
            <Button
              size="small"
              shape="circle"
              danger={isSelected}
              disabled={!isSelected} // ← только если строка отмечена чекбоксом
              icon={<DeleteOutlined />}
              onClick={() => onDeleteRow(record.key)}
              title={isSelected ? "Удалить строку" : "Отметьте строку слева"}
            />
          </Space>
        );
      },
    },
    {
      title: "Срочный",
      danaIndex: "express",
      key: "express",
      width: 70,
      fixed: "left",
      render: (_, record) => (
        <Checkbox
          checked={record.express === "Срочный"} // Отображает состояние чекбокса
          onChange={(e) => handleExpressChange(record.key, e.target.checked)}
        />
      ),
    },
    {
      title: "Название",
      dataIndex: "nameMTR",
      key: "nameMTR",
      width: 300,
      fixed: "left",
      sorter: (a, b) => (a.nameMTR || "").localeCompare(b.nameMTR || ""),
      ...getColumnSearchProps("nameMTR"),
    },
    {
      title: "Имя получателя материала",
      dataIndex: "address",
      key: "address",
      width: 150,
      fixed: "left",
      sorter: (a, b) => (a.address || "").localeCompare(b.address || ""),
      ...getColumnSearchProps("address"),
    },
    {
      title: "Поставка",
      width: 100,
      dataIndex: "supply",
      key: "supply",
      sorter: (a, b) => (a.supply || "").localeCompare(b.supply || ""),
      ...getColumnSearchProps("supply"),
    },
    {
      title: "Завод",
      width: 100,
      dataIndex: "factory",
      key: "factory",
      sorter: (a, b) => (a.factory || "").localeCompare(b.factory || ""),
      ...getColumnSearchProps("factory"),
    },
    {
      title: "Склад",
      dataIndex: "storage",
      key: "storage",
      width: 100,
      sorter: (a, b) => (a.storage || "").localeCompare(b.storage || ""),
      ...getColumnSearchProps("storage"),
    },
    {
      title: "Д/Отпуска материала",
      dataIndex: "vacationOfTheMaterial",
      key: "vacationOfTheMaterial",
      width: 150,
      sorter: (a, b) =>
        (a.vacationOfTheMaterial || "").localeCompare(
          b.vacationOfTheMaterial || ""
        ),
      ...getColumnSearchProps("vacationOfTheMaterial"),
    },
    {
      title: "Материал",
      dataIndex: "material",
      key: "material",
      width: 150,
      sorter: (a, b) => (a.material || "").localeCompare(b.material || ""),
      ...getColumnSearchProps("material"),
    },
    {
      title: "Партия",
      dataIndex: "party",
      key: "party",
      width: 150,
      sorter: (a, b) => (a.party || "").localeCompare(b.party || ""),
      ...getColumnSearchProps("party"),
    },
    {
      title: "Базовая ЕИ",
      dataIndex: "basic",
      key: "basic",
      width: 150,
      sorter: (a, b) => (a.basic || "").localeCompare(b.basic || ""),
      ...getColumnSearchProps("basic"),
    },
    {
      title: "Объем поставки",
      dataIndex: "supplyVolume",
      key: "supplyVolume",
      width: 150,
      defaultSortOrder: "descend",
      sorter: (a, b) => a.supplyVolume - b.supplyVolume, // Числовая сортировка
      ...getColumnSearchProps("supplyVolume"),
    },
    {
      title: "Создал",
      dataIndex: "created",
      key: "created",
      width: 110,
      sorter: (a, b) => (a.created || "").localeCompare(b.created || ""),
      ...getColumnSearchProps("created"),
    },
    {
      title: "Примечание",
      dataIndex: "note",
      key: "note",
      width: 110,
      render: (_, record) => (
        <Input
          size="small"
          placeholder="Введите примечание"
          value={record.note || ""}
          onChange={(e) => handleNoteChange(record.key, e.target.value)}
        />
      ),
    },
  ];

  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm();
    setSearchText(selectedKeys[0]);
    setSearchedColumn(dataIndex);
  };

  //сохранение и выход на главную
  const handleSaveAndExit = async () => {
    setLoad(true);
    try {
      await handleCreateZapiska();
      setLoad(false);
      handleCancel();
      handleLocationMain();
    } catch (error) {
      console.log(error);
    }
  };

  //Сохрание всех данных
  const handleCreateZapiska = async () => {
    setLoad(true);
    try {
      // 0) вычисляем регионы
      const regionIds = calcRegionIdsForCurrentTable();
      // 1) создаём записку (с регионами)
      const newZapiska = await apiZapiska.createZapiski(user?.id, regionIds);
      const zapiskaId = newZapiska?.data?.id;

      if (!zapiskaId) throw new Error("Не удалось получить id записки");

      // 3) создаём MTR-строки (в том же порядке, что tableData!)
      const formatTableForMtrList = tableData.map(({ express, note, id }) => ({
        express,
        note,
        zapiska: zapiskaId,
        vl06: id,
      }));

      await apiMtrList.createMtrList(formatTableForMtrList);

      // 3) ОБНОВЛЯЕМ СТАТУСЫ ВСЕХ МТР (VL06) → 20
      const vl06Ids = tableData.map(({ id }) => id).filter(Boolean);
      await Promise.all(
        vl06Ids.map((vl06Id) => apiVl06.updateStatus(vl06Id, { status: 20 }))
      ).catch((e) => console.warn("Не все статусы VL06 обновились:", e));
      message.success("Служебная записка создана. Статусы обновлены.", 3);

      navigate(`/editZapiskaFromImport/${newZapiska?.data?.id}`);
    } catch (error) {
      console.error("Ошибка при сохранение данных:", error);
      message.error(
        error?.message || "Не удалось сохранить служебную записку",
        4
      );
    } finally {
      setLoad(false);
      setIsModalOpenForSave(false);
    }
  };

  //открыть модальное окно при выходе
  const showModal = () => {
    setIsModalOpen(true);
  };

  //открыть модальное окно при сохранении
  const showModalForSave = () => {
    setIsModalOpenForSave(true);
  };

  //закрыть модальное окно
  const handleCancel = () => {
    setIsModalOpen(false);
    setIsModalOpenForSave(false);
  };

  // Функция удаления одной строки
  const onDeleteRow = (key) => {
    const updatedData = tableData.filter((row) => row.key !== key);
    handlePaginationAfterUpdate(updatedData);
  };

  //переход на главную
  function handleLocationMain() {
    setIsModalOpen(false);
    navigate("/");
  }

  const handlePaginationAfterUpdate = (updatedData) => {
    setTableData(updatedData);
    const newTotalPages = Math.ceil(updatedData.length / pageSize);

    // Обновляем текущую страницу, если текущая превышает новое число страниц
    if (currentPage > newTotalPages) {
      setCurrentPage(newTotalPages || 1); // Переход на последнюю страницу или первую, если данные отсутствуют
    }
  };

  //Обработка checkbox Срочность
  const handleExpressChange = (key, checked) => {
    const updatedData = tableData.map((item) =>
      item.key === key ? { ...item, express: checked ? "Срочный" : "" } : item
    );

    setTableData(updatedData);
  };

  //Обработка input Примечание
  const handleNoteChange = (key, value) => {
    const updatedData = tableData.map((item) =>
      item.key === key ? { ...item, note: value } : item
    );

    setTableData(updatedData);
  };

  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys);
  };

  // Функция отмены редактирования
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  const regions = async () => {
    try {
      const res = await apiRegions.getRegionsAll();
      setRegions(res);
    } catch (error) {
      console.error("Ошибка при получении регионов:", error);
    }
  };

  useEffect(() => {
    regions();
  }, []);

  return (
    <>
      {load ? (
        <Spin spinning={load} fullscreen />
      ) : (
        <Layout
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Header
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "0 10px",
              background: "#001529",
            }}
          >
            <div style={{ display: "flex", gap: "10px" }}>
              <Button
                onClick={() => handleExportToExcel(tableData)}
                color="green"
                icon={<FileExcelOutlined />}
                style={{
                  backgroundColor: "#217346", // зелёный фон
                  borderColor: "#217346", // зелёная рамка
                }}
              ></Button>
              <Button
                variant="solid"
                onClick={showModalForSave}
                disabled={!tableData.length || load}
              >
                Сохранить
              </Button>
              <span style={{ color: "#fff" }}></span>
            </div>
            <div>
              <span style={{ padding: "10px 10px", color: "#fff" }}>
                {user?.firstName} {user?.lastName}
              </span>
              <Button type="primary" onClick={showModal}>
                Выход
              </Button>
            </div>
          </Header>

          <Content style={{ flex: 1, padding: "10px" }}>
            <Space
              direction="vertical"
              size="middle"
              style={{
                display: "flex",
                margin: "5px",
              }}
            >
              <span style={{ fontSize: "18px", fontWeight: "bold" }}>
                Регионы доставки:&nbsp;
                {region
                  ? deliveryRegions.names.length
                    ? deliveryRegions.names.join(", ")
                    : "—"
                  : "Загрузка..."}
              </span>
            </Space>
            <Space
              direction="horizontal"
              size="middle"
              style={{ display: "flex", margin: 5, flexWrap: "wrap" }}
            >
              <Tag color={zapStatusColor}>
                Статус служебной записки: {zapStatusLabel}
              </Tag>
              <Tag>Позиций: {tableData?.length ?? 0}</Tag>
              <Tag>Суммарный объём: {totalVolume.toLocaleString("ru-RU")}</Tag>
              <Tag>
                Регионы:{" "}
                {deliveryRegions.names.length
                  ? deliveryRegions.names.join(", ")
                  : "—"}
              </Tag>
            </Space>

            <Table
              rowSelection={rowSelection}
              className="custom-table" // Применяем стили через className
              columns={columns}
              dataSource={tableData}
              scroll={{
                x: "max-content",
                y: 550 /* Уменьшение высоты прокрутки */,
              }}
              pagination={{
                pageSize,
                size: "small",
                current: currentPage,
                onChange: (page, pageSize) => {
                  setCurrentPage(page);
                  setPageSize(pageSize);
                },
              }}
              showSorterTooltip={{
                target: "sorter-icon",
              }}
            />
          </Content>
          <Footer style={{ textAlign: "center" }}>
            Югорское УМТСиК © {year.getFullYear()}
          </Footer>

          <Modal
            open={isModalOpen}
            title="Выход"
            onCancel={handleCancel}
            footer={[
              // Да — ВЫЙТИ С СОХРАНЕНИЕМ
              <Button
                key="yes"
                className="btn-send"
                onClick={handleSaveAndExit}
                loading={load}
              >
                Да
              </Button>,
              // Отмена — просто закрыть модалку
              <Button key="cancel" className="btn-save" onClick={handleCancel}>
                Отмена
              </Button>,
              // Нет — выход БЕЗ сохранения
              <Button
                key="no"
                className="btn-exit"
                onClick={handleLocationMain}
              >
                Нет
              </Button>,
            ]}
            centered
          >
            <p>Сохранить изменения перед выходом?</p>
          </Modal>
          <Modal
            open={isModalOpenForSave}
            title="Сохранить?"
            onCancel={handleCancel}
            footer={[
              <Button
                key="yes"
                className="btn-send"
                onClick={handleCreateZapiska}
                loading={load}
              >
                Да
              </Button>,
              <Button key="no" onClick={handleCancel}>
                Нет
              </Button>,
            ]}
            centered
          />
        </Layout>
      )}
    </>
  );
};

export default CreateZapiskaFromImport;
