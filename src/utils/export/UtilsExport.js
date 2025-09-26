import ExcelJS from "exceljs";
import { saveAs } from "file-saver"; // Для сохранения файла

// Функция экспорта данных в Excel
const handleExportToExcel = async (tableData) => {
  const columnMappings = {
    // number: "№ п/п",
    nameMTR: "Наименование МТР",
    party: "Код МТР",
    basic: "Ед. изм.",
    supplyVolume: "Кол-во",
    region: "Структурное подразделение Отправитель",
    transitional: "Структурное подразделение Получатель (промежуточный склад)",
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
  worksheet.mergeCells(`A${secondMergedRow.number}:N${secondMergedRow.number}`); // Объединяем ячейки от A до N
  worksheet.getRow(secondMergedRow.number).height = 50; // Устанавливаем высоту строки

  // Генерируем и сохраняем файл
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  saveAs(blob, "TableData.xlsx");
};

export default handleExportToExcel;