// Экспорт Приложения №3
import ExcelJS from "exceljs";
import dayjs from "dayjs";

/**
 * @param {Array} rows - массив записей в формате datasetWithExtras:
 *   [{ ...vl06/base fields..., __extras: { shipmentRequestDate, transportRequest, transportNumber, shipmentDate, recipientName, m11Date, m11Number, shippedQty, note } }]
 * @param {Object} opts - { filename?: string, meta?: { zapiskaId?, app3Id? } }
 */
export default async function exportApp3Excel(rows = [], opts = {}) {
  const { filename = "Приложение_3.xlsx", meta = {} } = opts;

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Приложение №3");

  // Шапка (мета)
  ws.addRow([`Приложение №3`, meta.app3Id ? `ID ${meta.app3Id}` : ""]);
  ws.addRow([`Служебная записка`, meta.zapiskaId ? `№ ${meta.zapiskaId}` : ""]);
  ws.addRow([`Дата выгрузки`, dayjs().format("DD.MM.YYYY HH:mm")]);
  ws.addRow([]);

  // Заголовки
  const headers = [
    "№",
    "Срочный",
    "Название",
    "Имя получателя материала",
    "Поставка",
    "Завод",
    "Склад",
    "Д/Отпуска материала",
    "Материал",
    "Партия",
    "Базовая ЕИ",
    "Объем поставки",
    "Заявка (дата)",
    "Груз сформирован в контейнер/автотранспорт",
    "Отгрузка (дата)",
    "Получатель",
    "М11 дата",
    "М11 №",
    "Отгружено (кол-во)",
    "Примечание",
  ];
  const head = ws.addRow(headers);
  head.font = { bold: true };
  head.alignment = { vertical: "middle", horizontal: "center", wrapText: true };

  // Ширины колонок
  const widths = [6, 10, 38, 30, 12, 10, 10, 16, 16, 14, 12, 14, 16, 34, 16, 24, 12, 12, 18, 28];
  ws.columns = widths.map((w) => ({ width: w }));

  const fmtDate = (iso) => (iso ? dayjs(iso).format("DD.MM.YYYY") : "");
  const parseQty = (v) => {
    if (v == null) return 0;
    const n = Number(String(v).replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  };
  const labelTransport = (type) =>
    type === "container" ? "Контейнер" : type === "auto" ? "Авто" : "";

  // Данные
  rows.forEach((rec, i) => {
    const ex = rec.__extras || {};
    // объединённая колонка «Груз сформирован…»: тип + номер в одной ячейке
    const tLabel = labelTransport(ex.transportRequest);
    const formedCell =
      tLabel && ex.transportNumber
        ? `${tLabel} ${ex.transportNumber}`
        : tLabel || ex.transportNumber || "";

    ws.addRow([
      i + 1,
      rec.urgent ? "Срочно" : "—",
      rec.nameMTR ?? "",
      rec.address ?? "",
      rec.supply ?? "",
      rec.factory ?? "",
      rec.storage ?? "",
      rec.vacationOfTheMaterial ? fmtDate(rec.vacationOfTheMaterial) : "",
      rec.material ?? "",
      rec.party ?? "",
      rec.basic ?? "",
      parseQty(rec.supplyVolume) || "",
      fmtDate(ex.shipmentRequestDate),
      formedCell,
      fmtDate(ex.shipmentDate),
      ex.recipientName ?? "",
      fmtDate(ex.m11Date),
      ex.m11Number ?? "",
      typeof ex.shippedQty === "number" ? ex.shippedQty : "",
      ex.note ?? "",
    ]);
  });

  // границы и подсветка хедера
  ws.eachRow((row, idx) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin", color: { argb: "FFEEEEEE" } },
        left: { style: "thin", color: { argb: "FFEEEEEE" } },
        bottom: { style: "thin", color: { argb: "FFEEEEEE" } },
        right: { style: "thin", color: { argb: "FFEEEEEE" } },
      };
      if (idx === head.number) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF6F6F6" } };
      }
    });
  });

  // Скачивание
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  a.remove();
}
