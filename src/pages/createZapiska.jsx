import { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import { MRT_Localization_RU } from "material-react-table/locales/ru";
import MuiMenuItem from "@mui/material/MenuItem";
import { styled } from "@mui/material/styles";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  DownloadOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  PlusOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { read, utils, writeFile } from "xlsx";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  PageSize,
} from "docx";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import Box from "@mui/material/Box";
import { Button, Modal, Spin, Layout, Typography, Select } from "antd";
import { api } from "../utils/ApiDirectories";
import { apiTable } from "../utils/ApiTableOrder";
import { api as apiOrder } from "../utils/ApiOrders";

const { Header, Footer } = Layout;
const { Text } = Typography;

const MenuItem = styled(MuiMenuItem)({
  display: "flex",
  gap: "0.75rem",
});
const year = new Date();

const CreateZapiska = () => {
  const [dataActivities, setDataActivities] = useState([]); //объекты
  const [deliveries, setDeliveries] = useState([]); //режимы доставки
  const [filials, setFilials] = useState([]); //филиалы
  const [dimensions, setDimensions] = useState([]); //единицы измерений
  const [tableData, setTableData] = useState([]); //данные из таблицы
  const [saveData, setSaveData] = useState(false); //вывод сообщения о том, что данные сохранены в БД
  const [load, setLoad] = useState(false); //загрузка
  const [fileName, setFileName] = useState(); //файл импорта
  const [isModalOpen, setIsModalOpen] = useState(false); //модульное окно
  const [orderData, setOrderData] = useState({});
  const [selectedItems, setSelectedItems] = useState([]);

  // const orderData = useSelector((state) => state.orders.orderName);

  const navigate = useNavigate();
  const { idOrder } = useParams();


  const OPTIONS = ['Apples', 'Nails', 'Bananas', 'Helicopters'];
  const filteredOptions = filials?.filter((o) => !selectedItems.includes(o));

  //запрос к БД на выгрузку всех МТР из распоряжения
  const getDataOrder = (idOrder) => {
    setLoad(true);
    apiOrder.getOrderById(idOrder).then((res) => {
      setOrderData(res);
      apiTable.getTableOrder(idOrder).then((res) => {
        setTableData(res);
        setLoad(false);
      });
    });
  };

  //добавление в store новой строки
  const handleSaveNewRow = ({ table, values }) => {
    const result = [values, ...tableData];
    setTableData([...result]);
    table.setCreatingRow(null);
    setSaveData(false);
  };

  //редактирование строки
  const handleEditRow = ({ exitEditingMode, row, values }) => {
    values.id = row.id;
    tableData[row.index] = values;
    setTableData([...tableData]);
    setSaveData(false);
    exitEditingMode();
  };

  //сохрание всех данных
  const handleSaveDB = async () => {
    setLoad(true);

    //добавление каждому объекту id распоряжения
    tableData?.map((item) => {
      item.order = idOrder;
    });

    let patchData = tableData?.filter((item) => item.id);
    let updateData = tableData?.filter((item) => !item.id);

    try {
      const promises = [
        ...patchData.map((item) => apiTable.patchTableOrder(item)),
        ...updateData.map((item) => apiTable.createTableOrder(item)),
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

  //удаление строки
  const deleteRow = (row) => {
    const data = { id: row.id };
    apiTable
      .deleteTableOrder(data)
      .then((res) => {
        const result = tableData.filter(
          (item, index) => index !== Number(row.id)
        );
        setTableData([result]);
      })
      .catch((err) => console.log(err));
  };

  //удаление выбранных строк
  async function deleteSelectRow(data) {
    try {
      const deletePromises = data.map((row) => apiTable.deleteTableOrder(row));
      await Promise.all(deletePromises);

      const updatedTableData = tableData.filter(
        (item) => !data.some((row) => row.id === item.id)
      );
      setTableData(updatedTableData);

      console.log("Table data updated successfully");
    } catch (error) {
      console.error("An error occurred while deleting rows:", error);
    }
  }

  // Функция экспорта таблицы в Word
  const handleExportToWord = () => {
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                orientation: "portrait", // Ориентация страницы
              },
              margin: {
                top: 1440,  // 2 см в пунктах (1 см = 28.35 pt, 2 см = 56.7 pt)
                left: 1420, // 2 см слева
                bottom: 1440, // 2 см снизу
                right: 1065, // 1.5 см справа
              },
            },
          },
          children: [
            // Создаем таблицу с двумя колонками без границ
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE }, // Общая ширина таблицы 100%
              rows: [
                new TableRow({
                  children: [
                    // Первая колонка (Слева) - Ширина 62%
                    new TableCell({
                      width: { size: 62, type: WidthType.PERCENTAGE }, // 62% от общей ширины
                      borders: { // Убираем границы для всех сторон ячеек
                        top: { style: "none", size: 0 },
                        left: { style: "none", size: 0 },
                        bottom: { style: "none", size: 0 },
                        right: { style: "none", size: 0 },
                      },
                      children: [
                        // Служебная записка
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: "Служебная записка",
                              bold: true, // Жирный шрифт
                              size: 28, // 14 кегель
                            }),
                          ],
                          alignment: "left", // Выравнивание по левому краю
                        }),
                        // Пустой абзац
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: "", // Пустой текст
                            }),
                          ],
                          alignment: "left", // Выравнивание по левому краю
                        }),
                        // База по хранению
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: "База по хранению и                                           реализации МТР (г. Югорск)",
                              bold: true, // Жирный шрифт
                              size: 28, // 14 кегель
                            }),
                          ],
                          alignment: "left", // Выравнивание по левому краю
                        }),
                      ],
                    }),
                    // Вторая колонка (Справа) - Ширина 38%
                    new TableCell({
                      width: { size: 38, type: WidthType.PERCENTAGE }, // 38% от общей ширины
                      borders: { // Убираем границы для всех сторон ячеек
                        top: { style: "none", size: 0 },
                        left: { style: "none", size: 0 },
                        bottom: { style: "none", size: 0 },
                        right: { style: "none", size: 0 },
                      },
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: "Заместителю начальника",
                              bold: true, // Жирный шрифт
                              size: 28, // 14 кегель
                            }),
                          ],
                          alignment: "center", // Центрируем текст
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: "Югорского УМТСиК",
                              bold: true, // Жирный шрифт
                              size: 28, // 14 кегель
                            }),
                          ],
                          alignment: "center", // Центрируем текст
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: "М.В. Татарчуку",
                              bold: true, // Жирный шрифт
                              size: 28, // 14 кегель
                            }),
                          ],
                          alignment: "center", // Центрируем текст
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            new Paragraph({
              text: "Отчет по данным",
              heading: "Heading1",
              spacing: { after: 300 },
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("ID")] }),
                    new TableCell({ children: [new Paragraph("Наименование МТР")] }),
                    new TableCell({ children: [new Paragraph("Габариты, мм")] }),
                    new TableCell({ children: [new Paragraph("Материал")] }),
                    new TableCell({ children: [new Paragraph("Ед. изм.")] }),
                    new TableCell({ children: [new Paragraph("Кол-во")] }),
                    new TableCell({ children: [new Paragraph("Примечание")] }),
                  ],
                }),
                ...tableData.map((item) =>
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph(item.id?.toString() || "")] }),
                      new TableCell({ children: [new Paragraph(item.nameMTR || "")] }),
                      new TableCell({ children: [new Paragraph(item.dimensionsMTR || "")] }),
                      new TableCell({ children: [new Paragraph(item.material || "")] }),
                      new TableCell({ children: [new Paragraph(item.dimension || "")] }),
                      new TableCell({ children: [new Paragraph(item.amountMTR?.toString() || "")] }),
                      new TableCell({ children: [new Paragraph(item.note || "")] }),
                    ],
                  })
                ),
              ],
            }),
          ],
        },
      ],
    });

    // Генерация и сохранение документа
    Packer.toBlob(doc).then((blob) => {
      saveAs(blob, "служебная_записка.docx");
    });
  };


  //экспорт в Excel
  const handleExportData = () => {
    const headings = [["id", "name", "date"]];

    const wb = utils.book_new();
    const ws = utils.json_to_sheet([]);
    utils.sheet_add_aoa(ws, headings);
    utils.sheet_add_json(ws, tableData, { origin: "A1", skipHeader: false });
    utils.book_append_sheet(wb, ws, "Report");
    writeFile(wb, "Report.xlsx");
  };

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
    for (let i = 0; i <= jsonData?.length - 1; i++) {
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
      };
      filterData.push(data);
    }
    setTableData(filterData);
    setLoad(false);
    setSaveData(false);
  };

  //переход на главную
  function handleLocationMain() {
    setIsModalOpen(false);
    navigate("/");
  }

  //открыть модальное окно при выходе
  const showModal = () => {
    setIsModalOpen(true);
  };

  //закрыть модальное окно
  const handleCancel = () => {
    setIsModalOpen(false);
  };

  // запрос на бекенд для выгрузки всех объектов
  const getActivities = () => {
    api
      .getActivitiesAll()
      .then((res) => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameActivity,
            value: item.nameActivity,
          };
        });
        setDataActivities(formattedDate);
      })
      .catch((err) => console.log(err));
  };

  // запрос на бекенд для выгрузки всех режимов доставки из БД
  const getDeliveriesAll = () => {
    api
      .getDeliveriesAll()
      .then((res) => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameDelivery,
            value: item.nameDelivery,
          };
        });
        setDeliveries(formattedDate);
      })
      .catch((err) => console.log(err));
  };

  // запрос на бекенд для выгрузки всех филиалов из БД
  const getFilialsAll = () => {
    api
      .getFilialsAll()
      .then((res) => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameFilial,
            value: item.nameFilial,
          };
        });
        setFilials(formattedDate);
      })
      .catch((err) => console.log(err));
  };

  // запрос на бекенд для выгрузки всех единиц измерения из БД
  const getDimensionsAll = () => {
    api
      .getDimensionsAll()
      .then((res) => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameDimension,
            value: item.nameDimension,
          };
        });
        setDimensions(formattedDate);
      })
      .catch((err) => console.log(err));
  };

  const handleCreateZapiska = () => {
    console.log("Create Zapiska");
  };

  //column definitions - strongly typed if you are using TypeScript (optional, but recommended)
  const columns = useMemo(
    () => [
      {
        accessorKey: "nameMTR",
        header: "Наименование МТР",
      },
      {
        accessorKey: "dimensionsMTR",
        header: "Габариты, мм",
      },
      {
        accessorKey: "material",
        header: "Материал",
      },
      {
        accessorKey: "dimension",
        editSelectOptions: dimensions,
        editVariant: "select",

        header: "Ед.изм.",
        grow: false,
        size: 50,
      },
      {
        accessorKey: "amountMTR",
        header: "Кол-во",
        grow: false,
        size: 50,
      },
      {
        accessorKey: "note",
        header: "Примечание",
      },
    ],
    [dimensions, filials]
  );

  //pass table options to useMaterialReactTable
  const table = useMaterialReactTable({
    columns,
    data: tableData, //must be memoized or stable (useState, useMemo, defined outside of this component, etc.)
    // createDisplayMode: 'row',
    // editDisplayMode: 'table',
    enableEditing: true,
    enableColumnPinning: true,
    enableRowNumbers: true, //автоматическая нумерация строк
    enableRowSelection: true, //чекбоксы для строк
    enableRowActions: true, //баннер для чекбоксов внизу
    enableStickyHeader: true, //закрепить шапку
    positionActionsColumn: "last", //доп кнопки в конце строк
    positionToolbarAlertBanner: "bottom",
    muiEditTextFieldProps: { variant: "outlined" }, //отображение input
    onCreatingRowSave: handleSaveNewRow, // функцию добавления строки
    onEditingRowSave: handleEditRow, // функцию редактирования строки
    enableDensityToggle: false,
    enableColumnActions: false,
    enableSorting: false, //отключение сортировки по столбцам
    localization: MRT_Localization_RU,
    positionCreatingRow: "top",
    initialState: {
      columnPinning: { right: ["mrt-row-actions"] },
      density: "compact",
      pagination: { pageIndex: 0, pageSize: 10 },
    },
    // enableColumnOrdering: false, //enable a feature for all columns
    // enableGlobalFilter: false, //turn off a feature

    getRowId: (row) => row.id,
    // muiToolbarAlertBannerProps: isLoadingUsersError
    //   ? {
    //       color: 'error',
    //       children: 'Error loading data',
    //     }
    //   : undefined,
    muiTableContainerProps: {
      sx: {
        minHeight: "500px",
      },
    },
    renderRowActionMenuItems: ({ closeMenu, row }) => [
      <MenuItem
        key={1}
        onClick={() => {
          deleteRow(row);
          closeMenu();
        }}
      >
        <DeleteIcon /> Удалить
      </MenuItem>,
    ],

    renderToolbarAlertBannerContent: ({ table }) => (
      <Box
        sx={{
          display: "flex",
          gap: "10px",
        }}
      >
        <Button
          color="error"
          variant="contained"
          onClick={() => deleteSelectRow(table.getSelectedRowModel().rows)}
        >
          Удалить выбранные строки
        </Button>
      </Box>
    ),

    muiTableProps: {
      sx: {
        caption: {
          captionSide: "top",
        },
      },
    },
    renderBottomToolbarCustomActions: () => (
      <Box sx={{ display: "flex", gap: "1rem", alignItems: "center" }}>
        <Button
          type="primary"
          onClick={() => {
            handleSaveDB();
          }}
          icon={<SaveOutlined />}
        >
          Сохранить
        </Button>
        {saveData && <span>&nbsp;Данные сохранены</span>}
      </Box>
    ),
    renderTopToolbarCustomActions: ({ table }) => (
      <>
        <Box
          sx={{
            display: "flex",
            gap: "16px",
            padding: "8px",
            flexWrap: "wrap",
          }}
        >
          <Button
            onClick={() => table.setCreatingRow(true)}
            icon={<PlusOutlined />}
          >
            Добавить строку
          </Button>
        </Box>
      </>
    ),
  });

  //note: you can also pass table options as props directly to <MaterialReactTable /> instead of using useMaterialReactTable
  //but the useMaterialReactTable hook will be the most recommended way to define table options

  useEffect(() => {
    // getDataOrder(idOrder);
    getActivities();
    getDeliveriesAll();
    getFilialsAll();
    getDimensionsAll();
  }, []);

  return (
    <>
      <Layout>
        <Header
          style={{
            display: "flex",
            flexDirection: "column",
            height: "auto",
            alignItems: "left",
            padding: "0 10px",
          }}
        >
          <div
            style={{
              alignItems: "left",
            }}
          >
            <Button type="primary" onClick={showModal}>
              Выход
            </Button>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "left",
              height: "22px",
              gap: "5px"
            }}
          >
            <Text type="success">Служебная записка № </Text> <input></input>{" "}
            <Text type="success"> от </Text>
            <input></input>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: "30px",
              margin: "10px 0",
              gap: "5px"
            }}
          >
            <Text type="success">Организовать доставку МТР в адрес:</Text>
            <Select
              mode="multiple"
              placeholder="Inserted are removed"
              value={selectedItems}
              onChange={setSelectedItems}
              style={{
                width: "50%",
              }}
              options={filteredOptions.map((item) => ({
                value: item,
                label: item,
              }))}
            />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: "30px",
              margin: "10px 0",
              gap: "5px"
            }}
          >
            <Button onClick={handleCreateZapiska} icon={<FileWordOutlined />}>
              Сформировать служебную записку
            </Button>
            <Button onClick={handleExportToWord} icon={<FileWordOutlined />}>
              Выгрузить таблицу в Word
            </Button>
            <Button onClick={handleExportData} icon={<FileExcelOutlined />}>
              Выгрузить таблицу в Excel
            </Button>
            <Button icon={<DownloadOutlined />}>
              <label htmlFor="fileImport">Импорт из Excel1</label>
            </Button>
          </div>

          {fileName && <span>&nbsp;{fileName} загружен</span>}
          <input
            id="fileImport"
            type="file"
            name="file"
            style={{ display: "none" }}
            onChange={handleImportData}
          ></input>
        </Header>
        {load ? (
          <Spin spinning={load} fullscreen />
        ) : (
          <>
            <MaterialReactTable table={table} />
          </>
        )}
        <Footer style={{ textAlign: "center" }}>© {year.getFullYear()}</Footer>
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
    </>
  );
};

export default CreateZapiska;
