import { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Table,
  Button,
  Modal,
  Input,
  Space,
  Layout,
  Checkbox,
  Select,
} from "antd";
import {
  DeleteOutlined,
  FileExcelOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import Highlighter from "react-highlight-words";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver"; // Для сохранения файла
import { api as apiMtrList } from "../utils/ApiMtrList";
import { api as apiZapiska } from "../utils/ApiZapiski";
import { api as ApiLinkVl06withZapiski } from "../utils/ApiLinkVl06withZapiski"

const { Header, Footer } = Layout;

const CreateZapiskaFromImport = () => {
  const location = useLocation();
  const updatedData = location.state?.selectedData || []; // Получение данных из state
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [tableData, setTableData] = useState(updatedData); // Управляем состоянием данных таблицы
  const [currentPage, setCurrentPage] = useState(1); // Текущая страница
  const [pageSize, setPageSize] = useState(10); // Размер страницы
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно
  const [load, setLoad] = useState(false); //загрузка
  const [searchText, setSearchText] = useState("");
  const [searchedColumn, setSearchedColumn] = useState("");
  const [selectedRegion, setSelectedRegion] = useState(null); // Участок
  const searchInput = useRef(null);

  console.log("tableData", tableData);

  const navigate = useNavigate();
  const year = new Date();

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
      render: (_, record) => (
        <Space>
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
    console.log("Create Zapiska");
    const formatTableForMtrList = tableData.map(
      ({ supplyVolume, region, express, note }) => ({
        amount: supplyVolume,
        region,
        express,
        note,
      })
    );
    console.log("formatTableForMtrList", formatTableForMtrList);
    try {
      const newZapiska = await apiZapiska.createZapiski();
      console.log("newZapiska", newZapiska);

      // Формирование нового массива с id из tableData и id из newZapiska
      const dataForLinkIdVlwithIdZapiski = tableData.map(({ id }) => ({
        vl06: id,
        zapiski: newZapiska.id,
      }));
      console.log("dataForLinkIdVlwithIdZapiski", dataForLinkIdVlwithIdZapiski);
      const linkIdVlwithIdZapiski = await ApiLinkVl06withZapiski.createLink(dataForLinkIdVlwithIdZapiski);
      console.log('linkIdVlwithIdZapiski', linkIdVlwithIdZapiski);

      const mtrList = await apiMtrList.createMtrList(formatTableForMtrList);
      console.log("mtrList", mtrList);
    } catch (error) {
      console.error("Ошибка при сохранение данных:", error);
    } finally {
      setLoad(false);
    }
  };

  //открыть модальное окно при выходе
  const showModal = () => {
    setIsModalOpen(true);
  };

  //закрыть модальное окно
  const handleCancel = () => {
    setIsModalOpen(false);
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

  // Функция экспорта данных в Excel
  const handleExportToExcel = async () => {
    const columnMappings = {
      // number: "№ п/п",
      nameMTR: "Наименование МТР",
      party: "Код МТР",
      basic: "Ед. изм.",
      supplyVolume: "Кол-во",
      region: "Структурное подразделение Отправитель",
      transitional:
        "Структурное подразделение Получатель (промежуточный склад)",
      requirementsLaying:
        "№ Требования-Накладной на перемещение МТР между транзитными складами (TR), № / дата Распоряжения",
      express:
        "Определние срочности осуществляемой перевозки(срочная / плановая)",
      address: "Структурное подразделение Получатель",
      theBasisForOrdering: "Основание для разнарядки",
      theNameOfTheRepairObject: "Наименование объекта ремонта",
      supply: "Особые отметки. № Требования-Накладной для конечного Получателя",
      note: "Примечание",
    };

    // Создаем книгу и лист
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("TableData");

    // Устанавливаем ширину колонок
    worksheet.getColumn(1).width = 7.5; // № п/п
    worksheet.getColumn(2).width = 41.4; // Наименование МТР
    worksheet.getColumn(3).width = 20; // Код МТР
    worksheet.getColumn(4).width = 7; // Ед. изм.
    worksheet.getColumn(5).width = 14; // Кол-во
    worksheet.getColumn(6).width = 27; // Структурное подразделение Отправитель
    worksheet.getColumn(7).width = 26; // Структурное подразделение Получатель (промежуточный склад)
    worksheet.getColumn(8).width = 22; // № Требования-Накладной на перемещение
    worksheet.getColumn(9).width = 22; // Определение срочности перевозки
    worksheet.getColumn(10).width = 30; // Структурное подразделение Получатель
    worksheet.getColumn(11).width = 23; // Основание для разнарядки
    worksheet.getColumn(12).width = 39; // Наименование объекта ремонта
    worksheet.getColumn(13).width = 31; // Особые отметки
    worksheet.getColumn(14).width = 25; // Примечание

    // Добавляем пустые строки для смещения заголовков в 10 и 11 строки
    for (let i = 0; i < 9; i++) {
      worksheet.addRow([]);
    }

    // Добавляем заголовки
    const headers = ["№ п/п", ...Object.values(columnMappings)];
    worksheet.addRow(headers);

    // Добавляем номера колонок после шапки
    const columnNumbers = [
      ...Array.from(
        { length: Object.keys(columnMappings).length + 1 },
        (_, i) => i + 1
      ),
    ];
    worksheet.addRow(columnNumbers);

    // Преобразуем данные с учетом колонок
    tableData.forEach((row, index) => {
      const rowData = [
        index + 1, // Нумерация строк
        ...Object.keys(columnMappings).map((key) => row[key] || ""),
      ];
      worksheet.addRow(rowData);
    });

    // Стили для заголовков
    worksheet.getRow(10).eachCell((cell) => {
      cell.font = { name: "PT Astra Serif", bold: true, size: 12 };
      cell.alignment = {
        vertical: "middle",
        horizontal: "center",
        wrapText: true, // Включаем перенос текста
      };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });

    // Стили для номеров колонок
    worksheet.getRow(11).eachCell((cell) => {
      cell.font = { name: "PT Astra Serif", bold: false, size: 11 };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });

    // Применяем стили для всех строк данных
    worksheet.eachRow((row, rowIndex) => {
      if (rowIndex > 11) {
        // Пропускаем шапку и номера колонок
        row.eachCell((cell) => {
          cell.font = { name: "PT Astra Serif", bold: false, size: 11 };
          cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" },
          };
        });
      }
    });

    // Вставляем текст в первую строку в ячейку L
    worksheet.getRow(1).getCell(12).value =
      "ВРИО начальника базы по хранению и реализации МТР";
    worksheet.getRow(1).getCell(12).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };
    worksheet.getRow(1).getCell(12).alignment = {
      vertical: "middle",
      horizontal: "left",
      wrapText: false,
    };

    // Вставляем текст во вторую строку в ячейку L
    worksheet.getRow(2).getCell(12).value = "Югорского УМТСиК (п.Приобье)";
    worksheet.getRow(2).getCell(12).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };
    worksheet.getRow(2).getCell(12).alignment = {
      vertical: "middle",
      horizontal: "left",
      wrapText: false,
    };

    // Вставляем текст в третью строку в ячейку L
    worksheet.getRow(3).getCell(12).value = "С.А. Волкову";
    worksheet.getRow(3).getCell(12).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };
    worksheet.getRow(3).getCell(12).alignment = {
      vertical: "middle",
      horizontal: "left",
      wrapText: false,
    };

    // Пропускаем одну строку и добавляем текст в 5 строку в ячейку L
    worksheet.addRow([]); // Пропуск строки
    worksheet.getRow(5).getCell(12).value = "Руководителям филиалов";
    worksheet.getRow(5).getCell(12).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };
    worksheet.getRow(5).getCell(12).alignment = {
      vertical: "middle",
      horizontal: "left",
      wrapText: false,
    };

    // Добавляем текст в 6 строку в ячейку L
    worksheet.getRow(6).getCell(12).value = "по списку";
    worksheet.getRow(6).getCell(12).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };
    worksheet.getRow(6).getCell(12).alignment = {
      vertical: "middle",
      horizontal: "left",
      wrapText: false,
    };

    // Добавляем текст в 7 строку в ячейку L
    worksheet.getRow(7).getCell(1).value = "Служебная записка";
    worksheet.getRow(7).getCell(1).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };
    worksheet.getRow(7).getCell(12).alignment = {
      vertical: "middle",
      horizontal: "left",
      wrapText: false,
    };

    // Добавляем текст в 8 строку в ячейку L
    const mergedUkaz = worksheet.getRow(8); // Явно указываем 8-ю строку
    const mergedTextUkaz =
      "Прошу Вас дать указания подчиненным сотрудникам оформить сопроводительные документы, расходную накладную, осуществить отгрузку поставленных МТР. Грузополучателю организовать вывоз и получение продукции согласно перечню:";
    mergedUkaz.getCell(1).value = mergedTextUkaz;
    mergedUkaz.getCell(1).font = {
      name: "PT Astra Serif",
      bold: false,
      size: 14,
    };
    mergedUkaz.getCell(1).alignment = {
      vertical: "middle",
      horizontal: "left",
      wrapText: true,
    };
    worksheet.mergeCells(`A8:N8`); // Объединяем ячейки в 8-й строке
    worksheet.getRow(8).height = 50; // Устанавливаем высоту строки

    // Пропускаем одну строку и добавляем текст в ячейки B и I
    worksheet.addRow([]); // Пропуск строки
    let footerRow = worksheet.addRow([]);
    footerRow.getCell(2).value = "Начальник отдела ..."; // Вставляем текст в ячейку B
    footerRow.getCell(2).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };
    footerRow.getCell(9).value = "И.О. Фамилия"; // Вставляем текст в ячейку I
    footerRow.getCell(9).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };

    // Пропускаем две строки и добавляем следующий текст
    worksheet.addRow([]); // Пропуск строки
    worksheet.addRow([]); // Пропуск строки
    footerRow = worksheet.addRow([]);
    footerRow.getCell(2).value = "Начальник Югорского УМТСиК"; // Вставляем текст в ячейку B
    footerRow.getCell(2).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };
    footerRow.getCell(9).value = "А.Н. Шишмарев"; // Вставляем текст в ячейку I
    footerRow.getCell(9).font = {
      name: "PT Astra Serif",
      bold: true,
      size: 14,
    };

    // Пропускаем две строки и добавляем объединенную ячейку с текстом
    worksheet.addRow([]); // Пропуск строки
    worksheet.addRow([]); // Пропуск строки
    const mergedRow = worksheet.addRow([]);
    const mergedText =
      "Участку Югорского УМТСиК обеспечить оформление Требования-накладной в системе ИУС ПТ в течение 1 рабочего дня с момента получения разнарядки по системе DIRECTUM. Расходная накладная формируется при фактической отгрузке продукции в адрес Филиала.";
    mergedRow.getCell(1).value = mergedText; // Вставляем текст в объединенную ячейку
    mergedRow.getCell(1).font = {
      name: "PT Astra Serif",
      bold: false,
      size: 12,
    };
    mergedRow.getCell(1).alignment = {
      vertical: "top",
      horizontal: "left",
      wrapText: true,
    };
    worksheet.mergeCells(`A${mergedRow.number}:N${mergedRow.number}`); // Объединяем ячейки от A до N
    worksheet.getRow(mergedRow.number).height = 50; // Устанавливаем высоту строки

    // Пропускаем одну строку и добавляем еще один текст в объединенной ячейке
    worksheet.addRow([]); // Пропуск строки
    const secondMergedRow = worksheet.addRow([]);
    const secondMergedText =
      "По факту поступления МТР на склад конечного грузополучателя, Филиал-грузополучатель оформляет Акт входного контроля 3-го этапа / запись в Журнал входного контроля согласно П-37-166-2013. Документацию по итогам входного контроля 3-его этапа грузополучатель направляет исполнителю данной служебной записки в течение 3-х рабочих дней.";
    secondMergedRow.getCell(1).value = secondMergedText; // Вставляем текст во вторую объединенную ячейку
    secondMergedRow.getCell(1).font = {
      name: "PT Astra Serif",
      bold: false,
      size: 12,
    };
    secondMergedRow.getCell(1).alignment = {
      vertical: "top",
      horizontal: "left",
      wrapText: true,
    };
    worksheet.mergeCells(
      `A${secondMergedRow.number}:N${secondMergedRow.number}`
    ); // Объединяем ячейки от A до N
    worksheet.getRow(secondMergedRow.number).height = 50; // Устанавливаем высоту строки

    // Генерируем и сохраняем файл
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "TableData.xlsx");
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

  const handleChangeSelect = (value) => {
    setSelectedRegion(value); // Сохраняем выбранное значение

    // Обновляем массив, добавляя новое свойство storage
    const updatedData = tableData.map((item) => ({
      ...item,
      region: value, // Добавляем или обновляем свойство storage
    }));

    setTableData(updatedData);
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
    console.log("selectedRowKeys changed: ", newSelectedRowKeys);
    setSelectedRowKeys(newSelectedRowKeys);
  };

  // Функция отмены редактирования
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  return (
    <>
      <Layout>
        <Header
          style={{
            display: "flex",
            flexDirection: "column",
            height: "auto",
            alignItems: "left",
            padding: "0 5px",
          }}
        >
          <div
            style={{
              alignItems: "left",
              lineHeight: "40px",
            }}
          >
            <Button type="primary" onClick={showModal}>
              Выход
            </Button>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: "30px",
              margin: "5px 0",
              gap: "5px",
            }}
          >
            <Button
              onClick={handleExportToExcel}
              // type="success"
              color="green"
              icon={<FileExcelOutlined />}
            ></Button>
            <Button variant="solid" onClick={handleCreateZapiska}>
              Сохранить
            </Button>
          </div>
        </Header>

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
          <p>Сохранить?</p>
        </Modal>
      </Layout>

      <Space
        direction="vertical"
        size="middle"
        style={{
          display: "flex",
          margin: "5px",
        }}
      >
        <Select
          defaultValue=""
          style={{
            width: 220,
          }}
          onChange={handleChangeSelect}
          options={[
            { value: "Участок1", label: "Участок 1" },
            { value: "Участок2", label: "Участок 2" },
            { value: "Участок3", label: "Участок 3" },
          ]}
        />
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
      <Footer style={{ textAlign: "center" }}>© {year.getFullYear()}</Footer>
    </>
  );
};

export default CreateZapiskaFromImport;
