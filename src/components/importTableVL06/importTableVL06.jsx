import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  ConfigProvider,
  Select,
} from "antd";
import ru_RU from "antd/locale/ru_RU";
import Highlighter from "react-highlight-words";
import "./ImportTableVL06.css"; // Подключаем файл стилей

const ImportTableVL06 = ({ initialData }) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [tableData, setTableData] = useState(initialData); // Управляем состоянием данных таблицы
  const [isEditing, setIsEditing] = useState(false);
  const [editingRow, setEditingRow] = useState(null); // Состояние текущей строки для редактирования
  const [currentPage, setCurrentPage] = useState(1); // Текущая страница
  const [pageSize, setPageSize] = useState(10); // Размер страницы
  const pageSizeOptions = [10, 20, 50, 100];
  const [searchText, setSearchText] = useState("");
  const [searchedColumn, setSearchedColumn] = useState("");
  const searchInput = useRef(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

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

  // Функция редактирования строки
  const onEdit = (record) => {
    setIsEditing(true); // Открываем модальное окно
    setEditingRow(record); // Устанавливаем текущую строку для редактирования
    form.setFieldsValue(record); // Заполняем форму текущими данными строки
  };

  // Функция сохранения изменений
  const onSave = () => {
    form.validateFields().then((values) => {
      console.log("Updated values:", values);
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

  // Функция удаления одной строки
  const onDeleteRow = (key) => {
    const updatedData = tableData.filter((row) => row.key !== key);
    handlePaginationAfterUpdate(updatedData);
  };

  // Функция удаления нескольких выбранных строк
  const onDeleteSelectedRows = () => {
    const updatedData = tableData.filter(
      (row) => !selectedRowKeys.includes(row.key)
    );
    setSelectedRowKeys([]);
    handlePaginationAfterUpdate(updatedData);
  };

  const handlePaginationAfterUpdate = (updatedData) => {
    setTableData(updatedData);
    const newTotalPages = Math.ceil(updatedData.length / pageSize);

    // Обновляем текущую страницу, если текущая превышает новое число страниц
    if (currentPage > newTotalPages) {
      setCurrentPage(newTotalPages || 1); // Переход на последнюю страницу или первую, если данные отсутствуют
    }
  };

  const onSelectChange = (newSelectedRowKeys) => {
    console.log("selectedRowKeys changed: ", newSelectedRowKeys);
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
      title: "Действия",
      key: "actions",
      fixed: "left",
      width: 100,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            shape="circle"
            icon={<EditOutlined />}
            onClick={() => onEdit(record)}
          />
          <Button
            size="small"
            danger
            shape="circle"
            icon={<DeleteOutlined />}
            onClick={() => onDeleteRow(record.key)}
          />
        </Space>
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

  return (
    <>
      {tableData ? (
        <>
          <ConfigProvider locale={ru_RU}>
            <Space style={{ marginTop: 16 }}>
              <Button
                size="small"
                type="primary"
                danger
                icon={<DeleteOutlined />}
                onClick={onDeleteSelectedRows}
                disabled={selectedRowKeys.length === 0}
              >
                Удалить выбранные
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
                showSizeChanger: false, // Отключаем встроенный выбор размера
                onChange: (page) => {
                  setCurrentPage(page);
                },
              }}
              showSorterTooltip={{
                target: "sorter-icon",
              }}
              bordered
              footer={() => (
                <Space>
                  <span>Всего строк: {tableData.length}</span>
                  <Select
                    value={pageSize}
                    onChange={(value) => {
                      setPageSize(value);
                      setCurrentPage(1); // Сбрасываем на первую страницу при изменении размера
                    }}
                    options={pageSizeOptions.map((size) => ({
                      value: size,
                      label: `${size} на странице`,
                    }))}
                    style={{ width: 150 }}
                  />
                </Space>
              )}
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
                {/* Добавьте другие поля здесь по аналогии */}
              </Form>
            </Modal>
          </ConfigProvider>
        </>
      ) : (
        ""
      )}
    </>
  );
};

export default ImportTableVL06;
