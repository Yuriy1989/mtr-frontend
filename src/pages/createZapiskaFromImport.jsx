import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Table, Button, Modal, Form, Input, Space, Layout, Steps } from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusSquareOutlined,
  FileExcelOutlined,
  LoadingOutlined,
  SmileOutlined,
  SolutionOutlined,
  UserOutlined,
} from "@ant-design/icons";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver"; // Для сохранения файла

const { Header, Footer } = Layout;

const CreateZapiskaFromImport = () => {
  const location = useLocation();
  const updatedData = location.state?.selectedData || []; // Получение данных из state
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [tableData, setTableData] = useState(updatedData); // Управляем состоянием данных таблицы
  const [isEditing, setIsEditing] = useState(false);
  const [editingRow, setEditingRow] = useState(null); // Состояние текущей строки для редактирования
  const [currentPage, setCurrentPage] = useState(1); // Текущая страница
  const [pageSize, setPageSize] = useState(10); // Размер страницы
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно
  const [load, setLoad] = useState(false); //загрузка
  const [form] = Form.useForm();

  const navigate = useNavigate();
  const year = new Date();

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
    },
    {
      title: "Имя получателя материала",
      dataIndex: "address",
      key: "address",
      width: 150,
      fixed: "left",
      sorter: (a, b) => (a.address || "").localeCompare(b.address || ""),
    },
    {
      title: "Поставка",
      width: 100,
      dataIndex: "supply",
      key: "supply",
      sorter: (a, b) => (a.supply || "").localeCompare(b.supply || ""),
    },
    {
      title: "Завод",
      width: 100,
      dataIndex: "factory",
      key: "factory",
    },
    {
      title: "Склад",
      dataIndex: "storage",
      key: "storage",
      width: 100,
      sorter: (a, b) => a.storage.localeCompare(b.storage),
    },
    {
      title: "Д/Отпуска материала",
      dataIndex: "vacationOfTheMaterial",
      key: "vacationOfTheMaterial",
      width: 150,
    },
    {
      title: "Материал",
      dataIndex: "material",
      key: "material",
      width: 150,
      sorter: (a, b) => (a.material || "").localeCompare(b.material || ""),
    },
    {
      title: "Партия",
      dataIndex: "party",
      key: "party",
      width: 150,
    },
    {
      title: "Базовая ЕИ",
      dataIndex: "basic",
      key: "basic",
      width: 150,
    },
    {
      title: "Объем поставки",
      dataIndex: "supplyVolume",
      key: "supplyVolume",
      width: 150,
      defaultSortOrder: "descend",
      sorter: (a, b) => a.supplyVolume - b.supplyVolume, // Числовая сортировка
    },
    {
      title: "Создал",
      dataIndex: "created",
      key: "created",
    },
  ];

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

  //сохранение и выход на главную
  const handleSaveAndExit = async () => {
    setLoad(true);
    try {
      await handleSaveDB();
      setLoad(false);
      handleCancel();
      handleLocationMain();
    } catch (error) {
      console.log(error);
    }
  };

  //сохрание всех данных
  const handleSaveDB = async () => {
    setLoad(true);

    // //добавление каждому объекту id распоряжения
    // tableData?.map((item) => {
    //   item.order = idOrder;
    // });

    // let patchData = tableData?.filter((item) => item.id);
    // let updateData = tableData?.filter((item) => !item.id);

    // try {
    //   const promises = [
    //     ...patchData.map((item) => apiTable.patchTableOrder(item)),
    //     ...updateData.map((item) => apiTable.createTableOrder(item)),
    //   ];

    //   await Promise.all(promises);

    //   // getDataOrder(idOrder);

    //   // setFileName(false);
    //   setLoad(false);
    //   // setSaveData(true);
    // } catch (error) {
    //   console.log(error);
    // }
  };

  const handleCreateZapiska = () => {
    console.log("Create Zapiska");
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
      sender: "Структурное подразделение Отправитель",
      transitional:
        "Структурное подразделение Получатель (промежуточный склад)",
      requirementsLaying:
        "№ Требования-Накладной на перемещение МТР между транзитными складами (TR), № / дата Распоряжения",
      dability:
        "Определние срочности осуществляемой перевозки(срочная / плановая)",
      address: "Структурное подразделение Получатель",
      theBasisForOrdering: "Основание для разнарядки",
      theNameOfTheRepairObject: "Наименование объекта ремонта",
      specialMarks:
        "Особые отметки. № Требования-Накладной для конечного Получателя",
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
            }}
          >
            <Button
              type="primary"
              icon={<PlusSquareOutlined />}
              size="small"
              onClick={handleCreateZapiska}
            >
              Создать
            </Button>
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
              type="primary"
              icon={<FileExcelOutlined />}
            >
              Сформировать служебную записку
            </Button>
            <Button color="cyan" variant="solid">
              Сохранить и отправить на согласование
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
      {/* <Space direction="horizontal"> */}
      <Steps
        style={{
          padding: "15px 15px",
        }}
        current={0}
        items={[
          {
            title: "Создание",
            description: "Формирование СЗ ресурсным отделом",
            icon: <LoadingOutlined />,
          },
          {
            title: "Согласование",
            description: "Согласование СЗ ресурсным отделом",
            subTitle: "00:00:08",
          },
          {
            title: "Комплектация",
            description:
              "Формирование и отправка до адресата/транзитного склада",
          },
          {
            title: "Перевозка",
            description: "Перевозка МТР",
          },
          {
            title: "Выполнено",
            description: "МТР доставлено до адресата",
          },
        ]}
      />
      {/* </Space> */}
      <Footer style={{ textAlign: "center" }}>© {year.getFullYear()}</Footer>
    </>
  );
};

export default CreateZapiskaFromImport;
