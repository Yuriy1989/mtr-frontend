import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Table,
  Button,
  Modal,
  Input,
  Space,
  Layout,
  Checkbox,
  Spin, //Лоадер
  App,
  Tag,
} from "antd";
import {
  DeleteOutlined,
  FileExcelOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import Highlighter from "react-highlight-words";
import handleExportToExcel from "../utils/export/UtilsExport";
import { api as apiMtrList } from "../utils/ApiMtrList";
import { api as apiZapiska } from "../utils/ApiZapiski";
import { api as apiRegions } from "../utils/ApiDirectories";
import "../theme/Application.css";
import {
  STATUS_FOR_ZAPISKA,
  statusColor,
  normalizeStatus,
} from "../constants/status";

const { Header, Content, Footer } = Layout;

const EditZapiskaFromInput = () => {
  const { message } = App.useApp(); // контекстный message
  const { idZapiska } = useParams();
  const location = useLocation();
  const updatedData = location.state?.selectedData || []; // Получение данных из state
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [tableData, setTableData] = useState(updatedData); // Управляем состоянием данных таблицы
  const [currentPage, setCurrentPage] = useState(1); // Текущая страница
  const [pageSize, setPageSize] = useState(10); // Размер страницы
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно
  const [isModalOpenForSave, setIsModalOpenForSave] = useState(false); //модульное окно для сохранения
  const [isModalOpenForSend, setIsModalOpenForSend] = useState(false); //модульное окно для отправки
  const [load, setLoad] = useState(false); //загрузка
  const [searchText, setSearchText] = useState("");
  const [searchedColumn, setSearchedColumn] = useState("");
  const [region, setRegions] = useState(null); // Участок
  const [zapiskaAndAuthor, setZapiskaAndAuthor] = useState(null); //записка

  const searchInput = useRef(null);
  const navigate = useNavigate();
  const user = useSelector((state) => state.users.userData);
  const year = new Date();
  const isLocked = useMemo(
    () => Number(zapiskaAndAuthor?.status ?? 0) >= 30,
    [zapiskaAndAuthor]
  );
  const zapStatus = normalizeStatus(zapiskaAndAuthor?.status);
  const statusLabel = STATUS_FOR_ZAPISKA[zapStatus] ?? `Статус ${zapStatus}`;
  const statusTagColor = statusColor(zapStatus); // используем твою палитру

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

  //Мобалка выхода
  // read-only: Нет (остаться), Да (выйти)
  // редактирование: Нет (выйти без сохранения), Отмена (остаться), Да (сохранить и выйти)
  const exitFooter = isLocked
    ? () => [
        <Button key="yes" className="btn-exit" onClick={handleLocationMain}>
          Да
        </Button>,
        <Button key="no" onClick={handleCancel}>
          Нет
        </Button>,
      ]
    : () => [
        <Button key="no" className="btn-exit" onClick={handleLocationMain}>
          Нет
        </Button>,
        <Button key="cancel" className="btn-save" onClick={handleCancel}>
          Отмена
        </Button>,
        <Button
          key="yes"
          className="btn-send"
          onClick={handleSaveAndExit}
          loading={load}
        >
          Да
        </Button>,
      ];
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
              disabled={!isSelected || isLocked} // ← только если строка отмечена чекбоксом и не в статусе 30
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
          disabled={isLocked}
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
          disabled={isLocked}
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
      await handleEditZapiska();
      setLoad(false);
      handleCancel();
      handleLocationMain();
    } catch (error) {
      console.log(error);
    }
  };

  //Сохрание всех данных
  const handleEditZapiska = async () => {
    setLoad(true);

    try {
      // 1) Обновляем строки mtrList
      const mtrItems = tableData.map(({ key, express, note }) => ({
        vl06Id: key, // чтобы связать строку mtrList с конкретным VL06
        express,
        note,
      }));
      // 2) Отправляем запросы в базу
      await apiMtrList.syncForZapiska(idZapiska, mtrItems);

      message.success("Данные успешно сохранены!");
      setIsModalOpenForSave(false);
    } catch (error) {
      console.error("Ошибка при сохранение данных:", error);
      message.error("Не удалось сохранить изменения");
    } finally {
      setLoad(false);
      setIsModalOpenForSave(false);
    }
  };

  //Сохрание всех данных
  const handleSendZapiska = async () => {
    setLoad(true);
    try {
      // 1) Синхронизация строк служебки
      const mtrItems = tableData.map(({ key, express, note }) => ({
        vl06Id: key,
        express,
        note,
      }));
      await apiMtrList.syncForZapiska(idZapiska, mtrItems);

      // 2) Отправка в работу (status: 30 и служебки, и всех её VL06)
      await apiZapiska.sendToWork(idZapiska);

      // 3) Обновим заголовок (чтобы отрисовать блокировки)
      const fresh = await apiZapiska.getIdZapiski(idZapiska);
      setZapiskaAndAuthor(fresh.data);

      message.success("Отправлено в работу");
      setIsModalOpenForSend(false);
    } catch (error) {
      console.error("Ошибка при отправке:", error);
      message.error(error?.message || "Не удалось отправить в работу");
    } finally {
      setLoad(false);
      setIsModalOpenForSend(false);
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

  //открыть модальное окно при сохранении
  const showModalFoSend = () => {
    setIsModalOpenForSend(true);
  };

  //закрыть модальное окно
  const handleCancel = () => {
    setIsModalOpen(false);
    setIsModalOpenForSave(false);
    setIsModalOpenForSend(false);
  };

  // Функция удаления одной строки
  const onDeleteRow = (key) => {
    const updatedData = tableData.filter((row) => row.key !== key);
    handlePaginationAfterUpdate(updatedData);
  };

  //переход на главную
  function handleLocationMain() {
    setIsModalOpen(false);
    navigate("/zapiska");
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

  // если заблокировано — вовсе уберём чекбоксы выбора строк
  const rowSelectionLocal = isLocked
    ? undefined
    : {
        selectedRowKeys,
        onChange: onSelectChange,
      };

  // Устанавливаем начальное состояние для строк
  const exportData = useCallback(async () => {
    try {
      setLoad(true);

      // 1. Получаем записку и автора
      const zapiska = await apiZapiska.getIdZapiski(idZapiska);
      setZapiskaAndAuthor(zapiska.data);

      // 4. Запрос по текущему состоянию MtrList для этой записки
      const mtrList = await apiMtrList.getMtrListForId(idZapiska);

      // 3. Формируем данные для таблицы
      const formatted = mtrList?.map((row) => ({
        key: row.vl06.id,
        keyMTR: row.id,
        nameMTR: row.vl06.nameMTR,
        address: row.vl06.address,
        supply: row.vl06.supply,
        factory: row.vl06.factory,
        storage: row.vl06.storage,
        vacationOfTheMaterial: row.vl06.vacationOfTheMaterial,
        material: row.vl06.material,
        party: row.vl06.party,
        basic: row.vl06.basic,
        supplyVolume: row.vl06.supplyVolume,
        created: row.vl06.created,
        express: row.express || "",
        note: row.note,
      }));

      setTableData(formatted);
    } catch (error) {
      console.error("Ошибка при получении данных для таблицы:", error);
      message.error("Не удалось загрузить данные для таблицы");
    } finally {
      setLoad(false);
    }
  }, [idZapiska, message]);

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
    // Устанавливаем начальное состояние для строк
    exportData();
  }, [exportData]);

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
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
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
                className="btn-save"
                onClick={showModalForSave}
                disabled={isLocked}
              >
                Сохранить
              </Button>
              <Button
                className="btn-send"
                onClick={showModalFoSend}
                disabled={isLocked}
              >
                Отправить
              </Button>

              <div style={{ marginLeft: 12 }}>
                {load ? (
                  <Spin size="small" style={{ color: "#fff" }} />
                ) : zapiskaAndAuthor ? (
                  <span color="blue" style={{ fontSize: 12, color: "#fff" }}>
                    Служебная записка № {zapiskaAndAuthor?.id} от{" "}
                    {new Date(zapiskaAndAuthor?.createdAt).toLocaleDateString(
                      "ru-RU",
                      { day: "2-digit", month: "2-digit", year: "numeric" }
                    )}
                    , Автор: {zapiskaAndAuthor?.user?.surname}{" "}
                    {zapiskaAndAuthor?.user?.firstName}
                    &nbsp;|&nbsp;
                    <Tag color={statusTagColor}>{statusLabel}</Tag>
                  </span>
                ) : (
                  <span color="default" style={{ fontSize: 12 }}>
                    Автор: не указан
                  </span>
                )}
              </div>
            </div>
            <div>
              <span style={{ padding: "10px 10px", color: "#fff" }}>
                {user?.firstName} {user?.lastName}
              </span>
              <Button className="btn-exit" onClick={showModal}>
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
              <Space
                direction="horizontal"
                size="middle"
                style={{ display: "flex", margin: 5, flexWrap: "wrap" }}
              >
                <Tag color={statusTagColor}>Статус: {statusLabel}</Tag>
                <Tag>Позиций: {tableData?.length ?? 0}</Tag>
                <Tag>
                  Суммарный объём:{" "}
                  {(tableData || [])
                    .reduce((s, r) => s + (Number(r.supplyVolume) || 0), 0)
                    .toLocaleString("ru-RU")}
                </Tag>
                <Tag>
                  Регионы:{" "}
                  {deliveryRegions.names.length
                    ? deliveryRegions.names.join(", ")
                    : "—"}
                </Tag>
              </Space>
            </Space>

            <Table
              rowSelection={rowSelectionLocal}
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
            footer={exitFooter}
          >
            <p>
              {isLocked
                ? "Выйти со страницы?"
                : "Сохранить изменения перед выходом?"}
            </p>
          </Modal>
          <Modal
            open={isModalOpenForSave}
            title="Сохранить?"
            onCancel={handleCancel}
            footer={[
              <Button
                key="yes"
                className="btn-send"
                onClick={handleEditZapiska}
                loading={load}
              >
                Да
              </Button>,
              <Button key="cancel" className="btn-save" onClick={handleCancel}>
                Отмена
              </Button>,
              <Button key="no" onClick={handleCancel}>
                Нет
              </Button>,
            ]}
            centered
          ></Modal>
          <Modal
            open={isModalOpenForSend}
            title="В работу?"
            onCancel={handleCancel}
            footer={[
              <Button
                key="yes"
                className="btn-send"
                onClick={handleSendZapiska}
                loading={load}
              >
                Да
              </Button>,
              <Button key="cancel" className="btn-save" onClick={handleCancel}>
                Отмена
              </Button>,
              <Button key="no" onClick={handleCancel}>
                Нет
              </Button>,
            ]}
            centered
          ></Modal>
        </Layout>
      )}
    </>
  );
};

export default EditZapiskaFromInput;
