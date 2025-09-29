// Экспорт Приложения №3 с отдельной вкладкой «Итоги по категориям»
import ExcelJS from "exceljs";
import dayjs from "dayjs";

/**
 * @param {Array} rows - массив записей datasetWithExtras:
 *   [{ nameMTR, ..., basic, supplyVolume, repairObjectName?, note?, __extras: { shipmentRequestDate, transportRequest, transportNumber, shipmentDate, recipientName, m11Date, m11Number, shippedQty, note } }]
 * @param {Object} opts - { filename?: string, meta?: { zapiskaId?, app3Id? }, dims?: Array, cats?: Array }
 */
export default async function exportApp3Excel(rows = [], opts = {}) {
  const { filename = "Приложение_3.xlsx", meta = {}, dims = [], cats = [] } = opts;

  const wb = new ExcelJS.Workbook();

  // ================== Вкладка 1: Приложение №3 (строки) ==================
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
    "Объект ремонта",
    "Примечание (служ.)",
    "Заявка (дата)",
    "Груз сформирован (тип/номер)",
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

  // Ширины колонок (под новые поля тоже)
  const widths = [6, 10, 38, 30, 12, 10, 10, 16, 16, 14, 12, 14, 16, 24, 16, 24, 12, 12, 18, 28, 26, 28];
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
      rec.repairObjectName ?? "",
      rec.note ?? "",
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

  // ================== Вкладка 2: Итоги по категориям ==================
  const wsSum = wb.addWorksheet("Итоги по категориям");

  const lower = (s) => (s == null ? "" : String(s).trim().toLowerCase());

  const dimByCode = new Map();
  const dimByAlias = new Map();
  const baseByCategory = new Map();
  const catName = new Map();

  if (Array.isArray(dims)) {
    for (const d of dims || []) {
      if (d?.code) dimByCode.set(lower(d.code), d);
      if (d?.nameDimension) dimByAlias.set(lower(d.nameDimension), d);
      if (Array.isArray(d?.aliases)) {
        for (const a of d.aliases) if (a) dimByAlias.set(lower(a), d);
      }
      if (d?.category && d?.isBase) baseByCategory.set(d.category, d);
    }
  }
  if (Array.isArray(cats)) {
    for (const c of cats || []) catName.set(c.key, c.nameRu || c.key);
  }

  const resolveDimension = (rawUnit) => {
    const s = lower(rawUnit);
    if (!s) return null;
    if (dimByCode.has(s)) return dimByCode.get(s);
    if (dimByAlias.has(s)) return dimByAlias.get(s);
    return null;
  };

  const toBase = (dim, qty) => {
    if (!dim || !dim.category) return null;
    const n = Number(qty) || 0;
    if (dim.isBase) return n;
    const k = dim.toBaseFactor != null ? Number(dim.toBaseFactor) : null;
    if (k == null) return null;
    return n * k;
  };

  // шапка листа
  wsSum.addRow([`Итоги по категориям (в базовых единицах)`]);
  wsSum.addRow([`Дата выгрузки`, dayjs().format("DD.MM.YYYY HH:mm")]);
  wsSum.addRow([]);
  const h2 = wsSum.addRow(["Категория", "Базовая ЕИ", "Необходимо", "Отправлено", "Остаток"]);
  h2.font = { bold: true };
  h2.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  wsSum.columns = [{ width: 40 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }];

  // расчёт
  const acc = new Map(); // catKey -> { unit, planned, shipped }
  for (const r of rows || []) {
    const dim = resolveDimension(r.basic);
    if (!dim?.category) continue;

    const base = baseByCategory.get(dim.category);
    const unit = base?.code || base?.nameDimension || "";

    const planned = toBase(dim, parseQty(r.supplyVolume));
    const shippedQty = typeof r.__extras?.shippedQty === "number" ? r.__extras.shippedQty : 0;
    const shipped = toBase(dim, shippedQty);

    const prev = acc.get(dim.category) || { unit, planned: 0, shipped: 0 };
    acc.set(dim.category, {
      unit,
      planned: prev.planned + (Number(planned) || 0),
      shipped: prev.shipped + (Number(shipped) || 0),
    });
  }

  const rowsForSum = Array.from(acc.entries()).map(([catKey, v]) => {
    const remainder = Math.max(0, (Number(v.planned) || 0) - (Number(v.shipped) || 0));
    return {
      catKey,
      catLabel: catName.get(catKey) || catKey,
      unit: String(v.unit || "").toUpperCase(),
      planned: Number(v.planned) || 0,
      shipped: Number(v.shipped) || 0,
      remainder,
    };
  });

  // сортируем по названию категории
  rowsForSum.sort((a, b) => a.catLabel.localeCompare(b.catLabel, "ru"));

  rowsForSum.forEach((r) => {
    wsSum.addRow([
      r.catLabel,
      r.unit,
      r.planned,
      r.shipped,
      r.remainder,
    ]);
  });

  wsSum.eachRow((row, idx) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin", color: { argb: "FFEEEEEE" } },
        left: { style: "thin", color: { argb: "FFEEEEEE" } },
        bottom: { style: "thin", color: { argb: "FFEEEEEE" } },
        right: { style: "thin", color: { argb: "FFEEEEEE" } },
      };
      if (idx === h2.number) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF6F6F6" } };
      }
      // eslint-disable-next-line no-mixed-operators
      if (idx > h2.number && cell.col === 3 || cell.col === 4 || cell.col === 5) {
        cell.numFmt = "# ##0.####"; // чуть аккуратней числа
      }
    });
  });

  // ============ Скачивание ============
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
