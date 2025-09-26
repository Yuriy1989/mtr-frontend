import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PlusSquareOutlined, SearchOutlined } from "@ant-design/icons";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  ConfigProvider,
  Tooltip,
  Tag,
  App
} from "antd";
import ru_RU from "antd/locale/ru_RU";
import Highlighter from "react-highlight-words";
import { api } from "../../utils/ApiDirectories";
import "./TableZapiska.css";
import {
  STATUS_FOR_MTR,
  statusColor,
  normalizeStatus,
  STATUS_SHORT_FOR_MTR,
} from "../../constants/status";

const TableZapiska = ({ initialData }) => {
   const { message } = App.useApp(); // контекстный message
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [tableData, setTableData] = useState(initialData); // Управляем состоянием данных таблицы
  const [isEditing, setIsEditing] = useState(false);
  const [editingRow, setEditingRow] = useState(null); // Состояние текущей строки для редактирования
  const [currentPage, setCurrentPage] = useState(1); // Текущая страница
  const [pageSize, setPageSize] = useState(10); // Размер страницы
  const [searchText, setSearchText] = useState("");
  const [searchedColumn, setSearchedColumn] = useState("");
  const searchInput = useRef(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  /**
   * Проверяет, что все selectedData относятся к одному региону.
   * selectedData: [{ storage: "S003", ... }, ...]
   * regions: [{ id, nameRegion, codeRegion: ["S003","S005",...] }, ...]
   */
  function checkSelectedRegions(selectedData, regions) {
    // code -> region
    const codeToRegion = new Map();
    regions.forEach((r) => {
      (r.codeRegion || []).forEach((code) => {
        // если код вдруг встречается у нескольких регионов — считаем это неоднозначностью
        const existed = codeToRegion.get(code);
        if (existed && existed.id !== r.id) {
          codeToRegion.set(code, { ...r, __ambiguous: true });
        } else {
          codeToRegion.set(code, r);
        }
      });
    });

    const usedRegionIds = new Set();
    const usedRegionNames = new Set();
    const notFoundCodes = new Set();
    const ambiguousCodes = new Set();

    selectedData.forEach((row) => {
      const code = row.storage;
      const region = codeToRegion.get(code);
      if (!region) {
        notFoundCodes.add(code);
        return;
      }
      if (region.__ambiguous) {
        ambiguousCodes.add(code);
        return;
      }
      usedRegionIds.add(region.id);
      usedRegionNames.add(region.nameRegion);
    });

    const ok =
      usedRegionIds.size <= 1 &&
      notFoundCodes.size === 0 &&
      ambiguousCodes.size === 0;

    return {
      ok,
      regionId: usedRegionIds.size === 1 ? [...usedRegionIds][0] : undefined,
      regionName:
        usedRegionNames.size === 1 ? [...usedRegionNames][0] : undefined,
      usedRegionIds: [...usedRegionIds],
      usedRegionNames: [...usedRegionNames],
      notFoundCodes: [...notFoundCodes],
      ambiguousCodes: [...ambiguousCodes],
    };
  }

  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm();
    setSearchText(selectedKeys[0]);
    setSearchedColumn(dataIndex);
  };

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

  // Функция сохранения изменений
  const onSave = () => {
    form.validateFields().then((values) => {
      const updatedData = tableData.map((row) =>
        row.key === editingRow.key ? { ...row, ...values } : row
      );
      setTableData(updatedData); // Обновляем данные таблицы
      setIsEditing(false);
      setEditingRow(null);
    });
  };

  // Функция отмены редактирования
  const onCancel = () => {
    setIsEditing(false);
    setEditingRow(null);
  };

  // Функция перехода на создание служебной записки из импортированных данных
  const onCreateZapiskaFromImport = async () => {
    const regions = await api.getRegionsAll();
    const selectedData = tableData.filter((row) =>
      selectedRowKeys.includes(row.key)
    );
    const result = checkSelectedRegions(selectedData, regions);

    // кейс: коды складов не найдены ни в одном регионе
    if (result.notFoundCodes.length) {
      Modal.error({
        title: "Не найдены регионы для складов",
        content: `Для следующих складов не найден регион: ${result.notFoundCodes.join(
          ", "
        )}`,
      });
      return;
    }

    // кейс: один и тот же склад привязан к разным регионам (маловероятно, но проверим)
    if (result.ambiguousCodes.length) {
      Modal.error({
        title: "Неоднозначная привязка региона",
        content: `Склады ${result.ambiguousCodes.join(
          ", "
        )} встречаются в разных регионах. Уточните справочник регионов.`,
      });
      return;
    }

    // всё ок — один регион
    if (result.ok) {
      message.success(`Регион: ${result.regionName}`);
      navigate("/createZapiskaFromImport", { state: { selectedData } });
      return;
    }

    // разные регионы — спрашиваем подтверждение
    Modal.confirm({
      title: "Есть МТР для разных регионов",
      content: `Обнаружены склады из разных регионов: ${result.usedRegionNames.join(
        ", "
      )}. Продолжить?`,
      okText: "Да",
      cancelText: "Нет",
      onOk: () => {
        navigate("/createZapiskaFromImport", { state: { selectedData } });
      },
    });
  };

  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys);
  };

  // Функция отмены редактирования
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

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
      title: "Статус",
      dataIndex: "status",
      key: "status",
      fixed: "left",
      width: 88,
      align: "center",
      filters: Object.entries(STATUS_FOR_MTR).map(([v, text]) => ({
        text,
        value: Number(v),
      })),
      onFilter: (value, record) =>
        Number(record.status ?? 10) === Number(value),
      sorter: (a, b) => Number(a.status ?? 10) - Number(b.status ?? 10),
      render: (value) => {
        const code = Number(value ?? 10);
        const textFull = STATUS_FOR_MTR[code] || "—";
        const textShort = STATUS_SHORT_FOR_MTR[code] || textFull;

        return (
          <Tooltip title={textFull}>
            <Tag
              color={statusColor(code)}
              style={{
                paddingInline: 6, // ужимаем горизонтальные отступы
                height: 22,
                lineHeight: "22px",
                fontSize: 12, // компактнее шрифт
                marginInline: 0, // чтобы не раздвигать колонку
                whiteSpace: "nowrap",
              }}
            >
              {textShort}
            </Tag>
          </Tooltip>
        );
      },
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
      ...getColumnSearchProps("address"),
      sorter: (a, b) => (a.address || "").localeCompare(b.address || ""),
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
  ];

  useEffect(() => {
    setTableData(
      (initialData || []).map((r) => ({
        ...r,
        status: normalizeStatus(r.status),
      }))
    );
  }, [initialData]);

  return (
    <>
      {tableData ? (
        <>
          <ConfigProvider locale={ru_RU}>
            <Space style={{ marginTop: 16 }}>
              <Button
                size="small"
                type="primary"
                ghost
                icon={<PlusSquareOutlined />}
                onClick={onCreateZapiskaFromImport}
                disabled={selectedRowKeys.length === 0}
              >
                Создать из выбранных элементов
              </Button>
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
              rowClassName={(record) =>
                Number(record.status) === 0 ? "row-deleted" : ""
              }
            />

            <Modal
              title="Редактировать данные"
              open={isEditing}
              onOk={onSave}
              onCancel={onCancel}
            >
              <Form form={form} layout="vertical">
                <Form.Item
                  name="material"
                  label="Материал"
                  rules={[
                    {
                      required: true,
                      message: "Пожалуйста, введите материал!",
                    },
                  ]}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="supply"
                  label="Поставка"
                  rules={[
                    {
                      required: true,
                      message: "Пожалуйста, введите поставку!",
                    },
                  ]}
                >
                  <Input />
                </Form.Item>
              </Form>
            </Modal>
          </ConfigProvider>
        </>
      ) : null}
    </>
  );
};

export default TableZapiska;
