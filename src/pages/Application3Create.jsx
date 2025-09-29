// src/pages/Application3Create.jsx
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  App,
  Button,
  Card,
  ConfigProvider,
  DatePicker,
  Input,
  InputNumber,
  Modal,
  Table,
  Tag,
  Typography,
  Segmented,
  Space,
  Tooltip,
  Select,
  Switch,            // ⬅️ NEW
} from "antd";
import {
  SaveOutlined,
  RollbackOutlined,
  SearchOutlined,
  DownloadOutlined,
  SendOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { api as ApiZapiski } from "../utils/ApiZapiski";
import { api as apiMtrList } from "../utils/ApiMtrList";
import { api as apiRegions } from "../utils/ApiDirectories";
import { api as apiDirectories } from "../utils/ApiDirectories";
import { api as apiApplications } from "../utils/ApiApplications";
import "../theme/Application3Create.css";
import exportApp3Excel from "../utils/export/exportApp3Excel";

const { Title, Text } = Typography;

const toBool = (v) => {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    return s !== "" && s !== "0" && s !== "false" && s !== "нет" && s !== "no";
  }
  return false;
};
const parseQty = (v) => {
  if (v == null) return 0;
  const n = Number(String(v).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
const fmtDate = (iso) => (iso ? dayjs(iso).format("DD.MM.YYYY") : "");
const isoOrNull = (d) => (d ? d.toISOString() : null);

const mapMtrToRows = (mtrList = []) =>
  (mtrList || []).map((row, idx) => {
    const v = row?.vl06 || row?.linkMtrList?.[0]?.vl06 || {};
    return {
      key: row.id ?? idx,
      vl06Id: v.id ?? null,
      vl06Status: v.status ?? null,

      nameMTR: v.nameMTR,
      address: v.address,
      supply: v.supply,
      factory: v.factory,
      storage: v.storage,
      vacationOfTheMaterial: v.vacationOfTheMaterial,
      material: v.material,
      party: v.party,
      basic: v.basic,
      supplyVolume: v.supplyVolume,
      created: v.created,
      urgent: toBool(row?.express),

      repairObjectName: row?.repairObjectName ?? null,
      note: row?.note ?? null,
    };
  });

const getRegionNameByStorage = (storageCode, regionsArr) => {
  if (!regionsArr || !Array.isArray(regionsArr)) return null;
  const found = regionsArr.find(
    (r) => Array.isArray(r.codeRegion) && r.codeRegion.includes(storageCode)
  );
  return found?.nameRegion || null;
};

const defaultsPerRow = {
  shipmentRequestDate: null,
  transportRequest: null, // "container" | "auto" | null
  transportNumber: "",
  shipmentDate: null,
  recipientName: "",
  m11Date: null,
  m11Number: "",
  shippedQty: null,
  note: "",
};

const normalize = (v) => String(v ?? "").toLowerCase();

export default function Application3Create() {
  const { linkId: linkIdParam } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const passedZapiska = location.state?.zapiska || null;
  const stateLinkId = location.state?.linkId;
  const openLeftoversOnly = !!location.state?.leftoversOnly; // ⬅️ NEW
  const { message } = App.useApp();

  const normalizeId = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const linkIdFromUrl = normalizeId(linkIdParam);
  const linkIdFromState = normalizeId(stateLinkId);
  const linkId = linkIdFromUrl ?? linkIdFromState;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [sending, setSending] = useState(false);
  const [uiLocked, setUiLocked] = useState(false);

  const [mtrListRaw, setMtrListRaw] = useState([]);
  const [appRowsRaw, setAppRowsRaw] = useState([]);
  const [zapiskaId, setZapiskaId] = useState(null);
  const [app3Id, setApp3Id] = useState(null);
  const [zapiska, setZapiska] = useState(passedZapiska || null);
  const [mtrRows, setMtrRows] = useState([]);
  const [regions, setRegions] = useState([]);
  const [rowExtras, setRowExtras] = useState({});
  const [viewMode, setViewMode] = useState("Основные");
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [bulkTransportNumber, setBulkTransportNumber] = useState("");
  const [globalQuery, setGlobalQuery] = useState("");
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [leftoversOnly, setLeftoversOnly] = useState(false); // ⬅️ NEW
  const [app3Status, setApp3Status] = useState(null);

  // NEW: карта «уже было отгружено» на момент открытия (для ограничений)
  const [baseShipped, setBaseShipped] = useState({}); // key -> number  ⬅️ NEW

  const isRowLockedByStatus = (row) => Number(row?.vl06Status) === 50;
  const [bulkRecipient, setBulkRecipient] = useState("");
  const [bulkM11Date, setBulkM11Date] = useState(null);
  const [zayvkaDate, setZayvkaM11Date] = useState(null);
  const [otgruzkaDate, setOtgruzkaDate] = useState(null);
  const [bulkM11Number, setBulkM11Number] = useState("");
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const readOnly = Number(app3Status) === 50 || Number(zapiska?.status) === 50;

  // NEW: флаг блокировки UI, пока заявка на согласовании
  const [app3SendLock, setApp3SendLock] = useState(false);

  // NEW: справочники ЕИ
  const [dimensions, setDimensions] = useState([]);
  const [catList, setCatList] = useState([]);

  const user = useSelector((state) => state.users.userData);

  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(globalQuery), 250);
    return () => clearTimeout(t);
  }, [globalQuery]);

  // NEW: dirty не должен считаться при sendLock
  useEffect(() => {
    if (!loading && !readOnly && !app3SendLock) setDirty(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowExtras]);

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (!(!readOnly && dirty && !app3SendLock)) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, readOnly, app3SendLock]);

  useEffect(() => {
    const onKey = (e) => {
      const isSaveComb =
        (e.ctrlKey || e.metaKey) && (e.key === "s" || e.code === "KeyS");
      if (isSaveComb) {
        e.preventDefault();
        if (!saving && !readOnly) handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    saving,
    sending,
    uiLocked,
    rowExtras,
    mtrRows,
    zapiskaId,
    user?.id,
    app3SendLock,
  ]);

  const controlsDisabled =
    readOnly || saving || sending || uiLocked || app3SendLock;

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);
        if (!linkId) {
          message.error("Некорректный идентификатор приложения (linkId).");
          navigate("/application");
          return;
        }

        const app = await apiApplications.getApplicationById(linkId);
        if (!app) throw new Error("Application not found");

        const zId = app?.zapiska?.id;
        if (!Number.isFinite(Number(zId))) throw new Error("zapiskaId not found");

        setZapiskaId(Number(zId));
        setApp3Id(app.id);
        setApp3SendLock(!!app.sendLock);
        setApp3Status(app.status ?? null);

        const z =
          location.state?.zapiska ||
          (await ApiZapiski.getIdZapiski(zId).then((r) => r?.data || r));
        setZapiska(z);

        const list = await apiMtrList.getMtrListForId(zId);
        const rows = mapMtrToRows(list);
        setMtrRows(rows);
        setMtrListRaw(Array.isArray(list) ? list : []);

        const baseExtras = rows.reduce((acc, r) => {
          acc[r.key] = { ...defaultsPerRow };
          return acc;
        }, {});
        const baseShippedLocal = {}; // ⬅️ NEW

        const appRes = await apiApplications.getAppendix3ByZapiska(zId);
        const savedRows = appRes?.data?.rows || [];
        setAppRowsRaw(savedRows);

        for (const r of savedRows) {
          const key = r?.mtrList?.id;
          if (!key) continue;

          const shippedRaw = r?.discarded;
          const shipped =
            shippedRaw != null && shippedRaw !== ""
              ? Number(String(shippedRaw).replace(/\s/g, "").replace(",", "."))
              : null;

          baseExtras[key] = {
            shipmentRequestDate: r?.dateRequest || null,
            transportRequest: r?.format || null,
            transportNumber: r?.transportNumber || "",
            shipmentDate: r?.dateShipment || null,
            recipientName: r?.transit || "",
            m11Date: r?.dateM11 || null,
            m11Number: r?.numberM11 || "",
            shippedQty:
              Number.isFinite(shipped) ? shipped : shipped === 0 ? 0 : null,
            note: r?.addNote || "",
          };

          // фиксируем "отгружено ранее" на момент открытия
          baseShippedLocal[key] =
            Number.isFinite(shipped) && shipped >= 0 ? shipped : 0;
        }

        setRowExtras(baseExtras);
        setBaseShipped(baseShippedLocal); // ⬅️ NEW

        const regs = await apiRegions.getRegionsAll();
        setRegions(regs || []);
        setDirty(false);

        // стартовый показ «Остатки»:
        // если пришли со state leftoversOnly или статус = 60 (частично) — включаем
        const isPartial = Number(app.status) === 60;
        setLeftoversOnly(openLeftoversOnly || isPartial); // ⬅️ NEW
      } catch (e) {
        console.error(e);
        message.error("Ошибка загрузки Приложения № 3");
      } finally {
        setLoading(false);
      }
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkId]);

  // справочники ЕИ
  useEffect(() => {
    (async () => {
      try {
        const [dims, cats] = await Promise.all([
          apiDirectories.getDimensionsAll(),
          apiDirectories.getDimensionCategories(),
        ]);
        setDimensions(Array.isArray(dims) ? dims : []);
        setCatList(Array.isArray(cats) ? cats : []);
      } catch (e) {
        console.error("Не удалось получить справочники ЕИ:", e);
        setDimensions([]);
        setCatList([]);
      }
    })();
  }, []);

  const directions = useMemo(() => {
    const storages = [
      ...new Set(mtrRows.map((r) => r.storage).filter(Boolean)),
    ];
    const names = storages
      .map((code) => getRegionNameByStorage(code, regions))
      .filter(Boolean);
    return [...new Set(names)];
  }, [mtrRows, regions]);

  const fmtDateTime = (iso) =>
    iso
      ? new Date(iso).toLocaleString("ru-RU", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "—";

  // обновление доп. полей (с учётом блокировок)
  const setExtra = (rowKey, patch) => {
    if (readOnly || sending || uiLocked || app3SendLock) return;
    setRowExtras((p) => ({ ...p, [rowKey]: { ...p[rowKey], ...patch } }));
  };

  const doSend = async () => {
    try {
      setUiLocked(true);
      setSending(true);
      if (dirty && !app3SendLock) {
        await handleSave();
      }
      const resp = await ApiZapiski.sendToSent50(zapiskaId);
      const newStatus = resp?.data?.status ?? resp?.status ?? 60;
      setApp3Status(newStatus);
      setApp3SendLock(true);
      setZapiska((prev) => (prev ? { ...prev, status: newStatus } : prev));
      setDirty(false);
      message.success(
        newStatus === 50
          ? "Отправлено полностью. Заявка создана."
          : "Отправлено частично. Создана новая заявка."
      );
    } catch (e) {
      console.error(e);
      message.error("Не удалось отправить. Попробуйте позже.");
      setUiLocked(false);
    } finally {
      setSending(false);
    }
  };

  const datasetWithExtras = useMemo(
    () =>
      mtrRows.map((r) => ({
        ...r,
        __extras: rowExtras[r.key] || {},
      })),
    [mtrRows, rowExtras]
  );

  // остаток «по сохранённым данным» (что реально ещё можно отправить)
  const remainderSavedOf = (row) => {
    const vol = parseQty(row.supplyVolume);
    const shippedWas = Number(baseShipped[row.key] ?? 0);
    if (!Number.isFinite(vol)) return null;
    return Math.max(0, vol - shippedWas);
  };

  // остаток «по текущему вводу»
  const remainderCurrentOf = (row) => {
    const vol = parseQty(row.supplyVolume);
    const shippedNow =
      typeof row.__extras?.shippedQty === "number"
        ? row.__extras.shippedQty
        : 0;
    if (!Number.isFinite(vol)) return null;
    return Math.max(0, vol - shippedNow);
  };

  // строка доступна для редактирования, если есть остаток
  const isRowEditable = (row) =>
    !isRowLockedByStatus(row) && (remainderSavedOf(row) || 0) > 0;

  const normalizeStr = (s) => (s == null ? "" : String(s));

  const globallyFilteredRows = useMemo(() => {
    const q = normalize(normalizeStr(debouncedQuery));
    let base = datasetWithExtras;

    if (urgentOnly) base = base.filter((rec) => !!rec.urgent);
    if (leftoversOnly) base = base.filter((rec) => (remainderSavedOf(rec) || 0) > 0); // ⬅️ NEW

    if (!q) return base;

    return base.filter((rec) => {
      const ex = rec.__extras;
      const hay = [
        rec.urgent ? "срочно" : "",
        rec.nameMTR,
        rec.address,
        rec.supply,
        rec.factory,
        rec.storage,
        fmtDate(rec.vacationOfTheMaterial),
        rec.material,
        rec.party,
        rec.basic,
        String(parseQty(rec.supplyVolume)),
        rec.created,
        fmtDate(ex.shipmentRequestDate),
        ex.transportRequest,
        ex.transportNumber,
        fmtDate(ex.shipmentDate),
        ex.recipientName,
        fmtDate(ex.m11Date),
        ex.m11Number,
        ex.shippedQty != null ? String(ex.shippedQty) : "",
        ex.note,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [datasetWithExtras, urgentOnly, leftoversOnly, debouncedQuery]);

  // ======= нормализация по категориям (для сводки) =======
  const lower = (s) => (s == null ? "" : String(s).trim().toLowerCase());

  const dimByCode = useMemo(() => {
    const m = new Map();
    for (const d of dimensions || []) if (d.code) m.set(lower(d.code), d);
    return m;
  }, [dimensions]);

  const dimByAlias = useMemo(() => {
    const m = new Map();
    for (const d of dimensions || []) {
      if (Array.isArray(d.aliases)) {
        for (const t of d.aliases) if (t) m.set(lower(t), d);
      }
      if (d.nameDimension) m.set(lower(d.nameDimension), d);
    }
    return m;
  }, [dimensions]);

  const baseByCategory = useMemo(() => {
    const m = new Map();
    for (const d of dimensions || [])
      if (d?.category && d.isBase) m.set(d.category, d);
    return m;
  }, [dimensions]);

  const catName = useMemo(() => {
    const map = new Map();
    for (const c of catList || []) map.set(c.key, c.nameRu || c.key);
    return map;
  }, [catList]);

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

  const totals = useMemo(() => {
    let rows = datasetWithExtras;
    if (urgentOnly) rows = rows.filter((r) => !!r.urgent);
    if (leftoversOnly) rows = rows.filter((r) => (remainderSavedOf(r) || 0) > 0); // ⬅️ NEW

    const total = rows.length;

    let shippedSum = 0;
    let volumeSum = 0;
    let overCount = 0;
    let remainderCount = 0;

    rows.forEach((r) => {
      const ex = r.__extras || {};
      const shipped = typeof ex.shippedQty === "number" ? ex.shippedQty : 0;
      const vol = parseQty(r.supplyVolume) || 0;

      const remainder = Number.isFinite(vol) ? Math.max(0, vol - shipped) : 0;

      if (remainder > 0) remainderCount += 1;
      shippedSum += shipped;
      volumeSum += vol;
      if (shipped > vol && Number.isFinite(vol)) overCount += 1;
    });

    return { total, shippedSum, volumeSum, overCount, remainderCount };
  }, [datasetWithExtras, urgentOnly, leftoversOnly]);

  const totalsByCategory = useMemo(() => {
    let rows = datasetWithExtras;
    if (urgentOnly) rows = rows.filter((r) => !!r.urgent);
    if (leftoversOnly) rows = rows.filter((r) => (remainderSavedOf(r) || 0) > 0); // ⬅️ NEW

    const acc = new Map();
    for (const r of rows) {
      const dim = resolveDimension(r.basic);
      if (!dim?.category) continue;

      const base = baseByCategory.get(dim.category);
      const unit = base?.code || base?.nameDimension || "";
      const planned = toBase(dim, parseQty(r.supplyVolume));
      const shipped = toBase(
        dim,
        typeof r.__extras?.shippedQty === "number" ? r.__extras.shippedQty : 0
      );

      if (planned == null && shipped == null) continue;

      const prev = acc.get(dim.category) || { unit, planned: 0, shipped: 0 };
      acc.set(dim.category, {
        unit,
        planned: prev.planned + (Number(planned) || 0),
        shipped: prev.shipped + (Number(shipped) || 0),
      });
    }

    const out = {};
    for (const [cat, v] of acc.entries()) {
      out[cat] = {
        unit: v.unit,
        planned: v.planned,
        shipped: v.shipped,
        remainder: Math.max(0, (Number(v.planned) || 0) - (Number(v.shipped) || 0)),
      };
    }
    return out;
  }, [datasetWithExtras, urgentOnly, leftoversOnly, baseByCategory, resolveDimension]);

  const isM11Invalid = (rowKey) => {
    const ex = rowExtras[rowKey] || {};
    if (!ex.m11Date || !ex.shipmentDate) return false;
    const m11 = dayjs(ex.m11Date).startOf("day");
    const ship = dayjs(ex.shipmentDate).startOf("day");
    return m11.isBefore(ship);
  };

  const textSearchProps = ({ accessor }) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
      <div style={{ padding: 8, width: 220 }}>
        <Input
          autoFocus
          allowClear
          placeholder="Поиск…"
          value={selectedKeys[0]}
          onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => confirm()}
          style={{ marginBottom: 8, display: "block" }}
        />
        <Space>
          <Button type="primary" size="small" onClick={() => confirm()}>
            Найти
          </Button>
          <Button
            size="small"
            onClick={() => {
              clearFilters();
              confirm();
            }}
          >
            Сброс
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered) => (
      <SearchOutlined style={{ color: filtered ? "#1677ff" : undefined }} />
    ),
    onFilter: (value, record) =>
      normalize(accessor(record)).includes(normalize(value)),
  });

  const numberRangeProps = ({ accessor }) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys = [], confirm, clearFilters }) => {
      const [min = "", max = ""] = selectedKeys;
      return (
        <div style={{ padding: 8, width: 220 }}>
          <Space direction="vertical" style={{ width: "100%" }}>
            <InputNumber
              placeholder="Мин"
              style={{ width: "100%" }}
              value={min === "" ? null : Number(min)}
              onChange={(v) => setSelectedKeys([v ?? "", max])}
            />
            <InputNumber
              placeholder="Макс"
              style={{ width: "100%" }}
              value={max === "" ? null : Number(max)}
              onChange={(v) => setSelectedKeys([min, v ?? ""])}
            />
            <Space>
              <Button type="primary" size="small" onClick={() => confirm()}>
                Применить
              </Button>
              <Button
                size="small"
                onClick={() => {
                  clearFilters();
                  confirm();
                }}
              >
                Сброс
              </Button>
            </Space>
          </Space>
        </div>
      );
    },
    filterIcon: (filtered) => (
      <SearchOutlined style={{ color: filtered ? "#1677ff" : undefined }} />
    ),
    onFilter: (valArray, record) => {
      const [min, max] = Array.isArray(valArray) ? valArray : ["", ""];
      const n = accessor(record);
      if (min !== "" && n < Number(min)) return false;
      if (max !== "" && n > Number(max)) return false;
      return true;
    },
  });

  const baseCols = [
    {
      title: "№",
      width: 50,
      align: "center",
      fixed: "left",
      render: (_, __, idx) => idx + 1,
    },
    {
      title: "Срочный",
      width: 100,
      align: "center",
      fixed: "left",
      sorter: (a, b) => Number(b.urgent) - Number(a.urgent),
      defaultSortOrder: "descend",
      filters: [
        { text: "Срочно", value: "yes" },
        { text: "Не срочно", value: "no" },
      ],
      onFilter: (v, rec) => (v === "yes" ? !!rec.urgent : !rec.urgent),
      render: (_, rec) =>
        rec.urgent ? <Tag className="urgent-tag">Срочно</Tag> : <Tag>—</Tag>,
    },
    {
      title: "Название",
      dataIndex: "nameMTR",
      ellipsis: true,
      width: 260,
      fixed: "left",
      ...textSearchProps({ accessor: (r) => r.nameMTR }),
    },
    {
      title: "Имя получателя материала",
      dataIndex: "address",
      ellipsis: true,
      width: 220,
      ...textSearchProps({ accessor: (r) => r.address }),
    },
    {
      title: "Поставка",
      dataIndex: "supply",
      width: 110,
      align: "center",
      ...textSearchProps({ accessor: (r) => r.supply }),
    },
    {
      title: "Завод",
      dataIndex: "factory",
      width: 90,
      align: "center",
      ...textSearchProps({ accessor: (r) => r.factory }),
    },
    {
      title: "Склад",
      dataIndex: "storage",
      width: 90,
      align: "center",
      ...textSearchProps({ accessor: (r) => r.storage }),
    },
    {
      title: "Д/Отпуска материала",
      dataIndex: "vacationOfTheMaterial",
      width: 140,
      align: "center",
      render: (v) => (v ? new Date(v).toLocaleDateString("ru-RU") : "—"),
      ...textSearchProps({ accessor: (r) => fmtDate(r.vacationOfTheMaterial) }),
    },
    {
      title: "Материал",
      dataIndex: "material",
      width: 140,
      ...textSearchProps({ accessor: (r) => r.material }),
    },
    {
      title: "Партия",
      dataIndex: "party",
      width: 130,
      ...textSearchProps({ accessor: (r) => r.party }),
    },
    {
      title: "Базовая ЕИ",
      dataIndex: "basic",
      width: 90,
      align: "center",
      ...textSearchProps({ accessor: (r) => r.basic }),
    },
    {
      title: "Объем поставки",
      dataIndex: "supplyVolume",
      width: 130,
      align: "right",
      render: (v) => {
        const n = parseQty(v);
        return n ? n : "—";
      },
      ...numberRangeProps({ accessor: (r) => parseQty(r.supplyVolume) }),
    },
  ];

  const extraCols = [
    {
      title: "№",
      width: 50,
      align: "center",
      fixed: "left",
      render: (_, __, idx) => idx + 1,
    },
    {
      title: "Срочный",
      width: 100,
      align: "center",
      fixed: "left",
      sorter: (a, b) => Number(b.urgent) - Number(a.urgent),
      defaultSortOrder: "descend",
      filters: [
        { text: "Срочно", value: "yes" },
        { text: "Не срочно", value: "no" },
      ],
      onFilter: (v, rec) => (v === "yes" ? !!rec.urgent : !rec.urgent),
      render: (_, rec) =>
        rec.urgent ? <Tag className="urgent-tag">Срочно</Tag> : <Tag>—</Tag>,
    },
    {
      title: "Название",
      dataIndex: "nameMTR",
      ellipsis: true,
      width: 250,
      fixed: "left",
      ...textSearchProps({ accessor: (r) => r.nameMTR }),
    },

    {
      title: "Заявка (дата)",
      width: 150,
      render: (_, rec) => {
        const v = rowExtras[rec.key]?.shipmentRequestDate;
        return (
          <DatePicker
            size="small"
            format="DD.MM.YYYY"
            value={v ? dayjs(v) : null}
            onChange={(d) =>
              setExtra(rec.key, { shipmentRequestDate: isoOrNull(d) })
            }
            disabled={controlsDisabled || !isRowEditable(rec)}
          />
        );
      },
      ...textSearchProps({
        accessor: (r) => fmtDate((rowExtras[r.key] || {}).shipmentRequestDate),
      }),
    },
    {
      title: "Груз сформирован в контейнер/автотранспорт",
      width: 340,
      render: (_, rec) => {
        const ex = rowExtras[rec.key] || {};
        const selVal = ex.transportRequest ?? "none";
        return (
          <Space.Compact block>
            <Select
              size="small"
              value={selVal}
              style={{ width: 120 }}
              onChange={(val) =>
                setExtra(rec.key, {
                  transportRequest: val === "none" ? null : val,
                })
              }
              options={[
                { value: "container", label: "Конт." },
                { value: "auto", label: "Авто" },
                { value: "none", label: "—" },
              ]}
              disabled={controlsDisabled || !isRowEditable(rec)}
            />
            <Input
              size="small"
              placeholder="Номер контейнер/авто"
              value={ex.transportNumber ?? ""}
              onChange={(e) =>
                setExtra(rec.key, { transportNumber: e.target.value })
              }
              style={{ width: 200 }}
              disabled={controlsDisabled || !isRowEditable(rec)}
            />
          </Space.Compact>
        );
      },
      filterDropdown: ({
        setSelectedKeys,
        selectedKeys,
        confirm,
        clearFilters,
      }) => {
        let state = { type: "any", number: "" };
        try {
          state = JSON.parse(selectedKeys?.[0] || "{}");
        } catch {}
        const setState = (patch) =>
          setSelectedKeys([JSON.stringify({ ...state, ...patch })]);
        return (
          <div style={{ padding: 8, width: 260 }}>
            <Space direction="vertical" style={{ width: "100%" }}>
              <Select
                size="small"
                value={state.type}
                onChange={(v) => setState({ type: v })}
                options={[
                  { value: "any", label: "Любой" },
                  { value: "container", label: "Контейнер" },
                  { value: "auto", label: "Авто" },
                  { value: "none", label: "Не сформирован" },
                ]}
              />
              <Input
                size="small"
                allowClear
                placeholder="По номеру"
                value={state.number}
                onChange={(e) => setState({ number: e.target.value })}
              />
              <Space>
                <Button type="primary" size="small" onClick={() => confirm()}>
                  Применить
                </Button>
                <Button
                  size="small"
                  onClick={() => {
                    clearFilters();
                    confirm();
                  }}
                >
                  Сброс
                </Button>
              </Space>
            </Space>
          </div>
        );
      },
      filterIcon: (filtered) => (
        <SearchOutlined style={{ color: filtered ? "#1677ff" : undefined }} />
      ),
      onFilter: (stateJSON, rec) => {
        let state = {};
        try {
          state = JSON.parse(stateJSON);
        } catch {}
        const ex = rowExtras[rec.key] || {};
        const typeOk =
          state.type === "any"
            ? true
            : state.type === "none"
            ? !ex.transportRequest
            : ex.transportRequest === state.type;
        const numOk = state.number
          ? normalize(ex.transportNumber).includes(normalize(state.number))
          : true;
        return typeOk && numOk;
      },
    },
    {
      title: "Отгрузка (дата)",
      width: 150,
      render: (_, rec) => {
        const v = rowExtras[rec.key]?.shipmentDate;
        return (
          <DatePicker
            size="small"
            format="DD.MM.YYYY"
            value={v ? dayjs(v) : null}
            onChange={(d) => setExtra(rec.key, { shipmentDate: isoOrNull(d) })}
            disabled={controlsDisabled || !isRowEditable(rec)}
          />
        );
      },
      ...textSearchProps({
        accessor: (r) => fmtDate((rowExtras[r.key] || {}).shipmentDate),
      }),
    },
    {
      title: "Получатель",
      width: 240,
      render: (_, rec) => {
        const v = rowExtras[rec.key]?.recipientName ?? "";
        return (
          <Input
            size="small"
            value={v}
            onChange={(e) => setExtra(rec.key, { recipientName: e.target.value })}
            placeholder="Транзитный / конечный"
            disabled={controlsDisabled || !isRowEditable(rec)}
          />
        );
      },
      ...textSearchProps({
        accessor: (r) => (rowExtras[r.key] || {}).recipientName || "",
      }),
    },
    {
      title: "М11 дата",
      width: 130,
      render: (_, rec) => {
        const v = rowExtras[rec.key]?.m11Date;
        const invalid = isM11Invalid(rec.key);
        return (
          <DatePicker
            size="small"
            format="DD.MM.YYYY"
            value={v ? dayjs(v) : null}
            onChange={(d) => setExtra(rec.key, { m11Date: isoOrNull(d) })}
            status={invalid ? "error" : undefined}
            disabled={controlsDisabled || !isRowEditable(rec)}
          />
        );
      },
      ...textSearchProps({
        accessor: (r) => fmtDate((rowExtras[r.key] || {}).m11Date),
      }),
    },
    {
      title: "М11 №",
      width: 130,
      render: (_, rec) => {
        const v = rowExtras[rec.key]?.m11Number ?? "";
        return (
          <Input
            size="small"
            value={v}
            onChange={(e) => setExtra(rec.key, { m11Number: e.target.value })}
            placeholder="Номер"
            disabled={controlsDisabled || !isRowEditable(rec)}
          />
        );
      },
      ...textSearchProps({
        accessor: (r) => (rowExtras[r.key] || {}).m11Number || "",
      }),
    },

    {
      title: "Объем поставки",
      dataIndex: "supplyVolume",
      width: 140,
      align: "right",
      render: (_, rec) => {
        const n = parseQty(rec.supplyVolume);
        return n ? n : "—";
      },
      ...numberRangeProps({ accessor: (r) => parseQty(r.supplyVolume) }),
    },
    {
      title: "Отгружено (кол-во)",
      width: 360,
      align: "right",
      render: (_, rec) => {
        const maxQty = parseQty(rec.supplyVolume);
        const prev = Number(baseShipped[rec.key] ?? 0); // уже отгружено ранее
        const val = rowExtras[rec.key]?.shippedQty;
        const num = typeof val === "number" ? val : null;

        const minAllowed = Number.isFinite(prev) ? prev : 0; // нельзя меньше ранее отправленного
        const maxAllowed = Number.isFinite(maxQty) ? maxQty : undefined;

        const setVal = (n) =>
          setExtra(rec.key, {
            shippedQty:
              typeof n === "number" ? Math.max(minAllowed, Math.min(n, maxQty)) : null,
          });

        const clampOnBlur = () => {
          if (typeof num !== "number") return;
          let next = num;
          if (Number.isFinite(maxQty) && next > maxQty) next = maxQty;
          if (next < minAllowed) next = minAllowed;
          if (next !== num) {
            setExtra(rec.key, { shippedQty: next });
          }
        };

        const remainderSaved = Number.isFinite(maxQty)
          ? Math.max(0, maxQty - minAllowed)
          : null;

        const remainderNow = remainderCurrentOf(rec);
        const editable = !controlsDisabled && isRowEditable(rec);

        return (
          <Space
            size={6}
            style={{ width: "100%", justifyContent: "flex-end", flexWrap: "wrap" }}
          >
            <InputNumber
              size="small"
              min={minAllowed}
              max={maxAllowed}
              value={num}
              onChange={setVal}
              onBlur={clampOnBlur}
              placeholder="0"
              style={{ width: 160 }}
              disabled={!editable}
            />
            <Tooltip title="Заполнить максимумом (равно объёму)">
              <Button
                size="small"
                className="btn-max"
                onClick={() => Number.isFinite(maxQty) && setExtra(rec.key, { shippedQty: maxQty })}
                disabled={!editable || !Number.isFinite(maxQty) || maxQty <= 0}
              >
                MAX
              </Button>
            </Tooltip>

            <Tooltip title="Заполнить остатком (добавить всё недостающее до объёма)">
              <Button
                size="small"
                className="btn-max"
                onClick={() =>
                  Number.isFinite(maxQty) &&
                  setExtra(rec.key, { shippedQty: Math.max(minAllowed, maxQty) })
                }
                disabled={!editable || !Number.isFinite(maxQty) || maxQty <= 0}
              >
                REM
              </Button>
            </Tooltip>

            <span style={{ color: "rgba(0,0,0,.45)" }}>
              ранее: {Number.isFinite(minAllowed) ? minAllowed : "—"} / объём:{" "}
              {Number.isFinite(maxQty) ? maxQty : "—"} / можно ещё:{" "}
              {Number.isFinite(remainderSaved) ? remainderSaved : "—"}
            </span>

            <span style={{ color: "rgba(0,0,0,.45)" }}>
              тек. ост.: {Number.isFinite(remainderNow) ? remainderNow : "—"}
            </span>
          </Space>
        );
      },
      ...numberRangeProps({
        accessor: (r) => {
          const ex = rowExtras[r.key] || {};
          return typeof ex.shippedQty === "number" ? ex.shippedQty : -Infinity;
        },
      }),
    },

    {
      title: "Примечание",
      width: 280,
      render: (_, rec) => {
        const v = rowExtras[rec.key]?.note ?? "";
        return (
          <Input
            size="small"
            value={v}
            onChange={(e) => setExtra(rec.key, { note: e.target.value })}
            placeholder="Комментарий…"
            disabled={controlsDisabled || !isRowEditable(rec)}
          />
        );
      },
      ...textSearchProps({
        accessor: (r) => (rowExtras[r.key] || {}).note || "",
      }),
    },

    {
      title: "Остаток",
      width: 120,
      align: "right",
      render: (_, rec) => {
        const rem = remainderCurrentOf(rec);
        return Number.isFinite(rem) ? rem : "—";
      },
    },
  ];

  const columns = viewMode === "Основные" ? baseCols : extraCols;

  const fillAllShippedToMax = () => {
    setRowExtras((prev) => {
      const next = { ...prev };
      mtrRows.forEach((r) => {
        if (controlsDisabled || !isRowEditable(r)) return;
        const maxQty = parseQty(r.supplyVolume);
        if (Number.isFinite(maxQty) && maxQty > 0) {
          next[r.key] = {
            ...(next[r.key] || { ...defaultsPerRow }),
            shippedQty: maxQty,
          };
        }
      });
      return next;
    });
  };
  const fillAllRequestDateToday = () => {
    const iso = zayvkaDate
      ? isoOrNull(dayjs(zayvkaDate).startOf("day").toDate())
      : null;
    setRowExtras((prev) => {
      const next = { ...prev };
      mtrRows.forEach((r) => {
        if (controlsDisabled || !isRowEditable(r)) return;
        next[r.key] = {
          ...(next[r.key] || { ...defaultsPerRow }),
          shipmentRequestDate: iso,
        };
      });
      return next;
    });
  };

  const fillAllShipmentDateToday = () => {
    const iso = otgruzkaDate
      ? isoOrNull(dayjs(otgruzkaDate).startOf("day").toDate())
      : null;
    setRowExtras((prev) => {
      const next = { ...prev };
      mtrRows.forEach((r) => {
        if (controlsDisabled || !isRowEditable(r)) return;
        next[r.key] = {
          ...(next[r.key] || { ...defaultsPerRow }),
          shipmentDate: iso,
        };
      });
      return next;
    });
  };

  const setAllTransport = (val) => {
    setRowExtras((prev) => {
      const next = { ...prev };
      mtrRows.forEach((r) => {
        if (controlsDisabled || !isRowEditable(r)) return;
        next[r.key] = {
          ...(next[r.key] || { ...defaultsPerRow }),
          transportRequest: val,
          transportNumber:
            bulkTransportNumber || (next[r.key]?.transportNumber ?? ""),
        };
      });
      return next;
    });
  };

  const setAllRecipient = () => {
    setRowExtras((prev) => {
      const next = { ...prev };
      mtrRows.forEach((r) => {
        if (controlsDisabled || !isRowEditable(r)) return;
        next[r.key] = {
          ...(next[r.key] || { ...defaultsPerRow }),
          recipientName: bulkRecipient,
        };
      });
      return next;
    });
  };

  const setAllM11Date = () => {
    const iso = bulkM11Date
      ? isoOrNull(dayjs(bulkM11Date).startOf("day").toDate())
      : null;
    setRowExtras((prev) => {
      const next = { ...prev };
      mtrRows.forEach((r) => {
        if (controlsDisabled || !isRowEditable(r)) return;
        next[r.key] = {
          ...(next[r.key] || { ...defaultsPerRow }),
          m11Date: iso,
        };
      });
      return next;
    });
  };

  const setAllM11Number = () => {
    setRowExtras((prev) => {
      const next = { ...prev };
      mtrRows.forEach((r) => {
        if (controlsDisabled || !isRowEditable(r)) return;
        next[r.key] = {
          ...(next[r.key] || { ...defaultsPerRow }),
          m11Number: bulkM11Number,
        };
      });
      return next;
    });
  };

  const exportAllTables = async () => {
    if (!datasetWithExtras.length) {
      message.warning("Нет данных для экспорта.");
      return;
    }
    await exportApp3Excel(datasetWithExtras, {
      filename: `Приложение_3_${zapiskaId ?? ""}.xlsx`,
      meta: { zapiskaId, app3Id },
      dims: dimensions,
      cats: catList,
    });
    message.success("Экспорт выполнен.");
  };

  const handleSave = async () => {
    try {
      if (app3SendLock) {
        message.info(
          "Заявка на транспорт на согласовании. Редактирование заблокировано."
        );
        return;
      }

      const invalidKeys = mtrRows
        .map((r) => r.key)
        .filter((k) => isM11Invalid(k));
      if (invalidKeys.length) {
        message.error(
          "Проверьте даты: «М11 дата» не может быть раньше «Отгрузка (дата)»."
        );
        return;
      }
      setSaving(true);

      const items = mtrRows
        .filter((r) => !isRowLockedByStatus(r))
        .map((r) => {
          const ex = rowExtras[r.key] || {};
          const maxQty = parseQty(r.supplyVolume);
          const minAllowed = Number(baseShipped[r.key] ?? 0);
          let shipped =
            typeof ex.shippedQty === "number"
              ? ex.shippedQty
              : null;

          // класт: [уже было; объём]
          if (shipped != null) {
            if (Number.isFinite(maxQty)) shipped = Math.min(shipped, maxQty);
            shipped = Math.max(shipped, minAllowed);
          }

          return {
            mtrListId: Number(r.key),
            dateRequest: ex.shipmentRequestDate || null,
            dateShipment: ex.shipmentDate || null,
            format: ex.transportRequest ?? null,
            transportNumber: ex.transportNumber || null,
            transit: ex.recipientName || "",
            dateM11: ex.m11Date || null,
            numberM11: ex.m11Number || "",
            shippedQty: shipped,
            note: ex.note || "",
          };
        });

      await apiApplications.saveAppendix3({
        zapiskaId: Number(zapiskaId),
        userId: user?.id,
        items,
      });

      message.success("Приложение № 3 сохранено.");
      setDirty(false);
      // после сохранения обновим «базово отгружено», чтобы ограничения были актуальны
      const fresh = {};
      items.forEach((it) => {
        if (typeof it.shippedQty === "number") fresh[it.mtrListId] = it.shippedQty;
      });
      setBaseShipped((prev) => ({ ...prev, ...fresh }));
    } catch (e) {
      console.error(e);
      message.error("Не удалось сохранить Приложение № 3");
    } finally {
      setSaving(false);
    }
  };

  const totalShipped = useMemo(
    () =>
      datasetWithExtras.reduce((s, r) => {
        const n =
          typeof r.__extras?.shippedQty === "number"
            ? r.__extras.shippedQty
            : 0;
        return s + (Number.isFinite(n) ? n : 0);
      }, 0),
    [datasetWithExtras]
  );

  const confirmAndSend = async () => {
    const invalidKeys = mtrRows
      .map((r) => r.key)
      .filter((k) => isM11Invalid(k));
    if (invalidKeys.length) {
      message.error(
        "Исправьте даты: «М11 дата» не может быть раньше «Отгрузка (дата)»."
      );
      return;
    }
    if (!zapiskaId) {
      message.error("Неизвестна служебная записка.");
      return;
    }
    if (totalShipped <= 0) {
      message.warning("Нет отгружаемых позиций. Укажите количество.");
      return;
    }
    setConfirmSendOpen(true);
  };

  const needsSave = !readOnly && dirty && !app3SendLock;

  return (
    <ConfigProvider
      theme={{
        token: { borderRadius: 8, fontSize: 12 },
        components: {
          Table: {
            cellPaddingBlockSM: 6,
            cellPaddingInlineSM: 8,
            headerBg: "#fafafa",
            headerSplitColor: "#f0f0f0",
            rowHoverBg: "#f5faff",
          },
        },
      }}
    >
      {/* Верхняя панель */}
      <div className="app3-topbar">
        <div className="app3-topbar-left" style={{ display: "flex", gap: 8 }}>
          <Button
            icon={<SaveOutlined />}
            className="app3-save btn-save"
            onClick={handleSave}
            loading={saving}
            disabled={controlsDisabled || !dirty}
          >
            {dirty && !app3SendLock ? "Сохранить" : "Сохранено"}
          </Button>

          <Button
            icon={<DownloadOutlined />}
            onClick={exportAllTables}
            disabled={!mtrListRaw.length && !appRowsRaw.length}
          >
            Экспорт (Excel)
          </Button>

          <Button
            icon={<SendOutlined />}
            className="btn-send"
            onClick={confirmAndSend}
            disabled={readOnly || !zapiskaId || app3SendLock || uiLocked}
            loading={sending}
          >
            Отправить
          </Button>
        </div>
        <div className="app3-topbar-right">
          <Button
            icon={<RollbackOutlined />}
            className="btn-exit"
            onClick={() => setExitOpen(true)}
          >
            Выход
          </Button>
        </div>
      </div>

      <div className="app3-container">
        <Card loading={loading || saving} bordered={false} className="app3-card">
          <Title level={4} style={{ margin: "0 0 8px" }}>
            Приложение № 3 {app3Id ? `#${app3Id}` : ""} по служебной записке{" "}
            {zapiskaId ? `#${zapiskaId}` : "—"}
            {Number(app3Status) === 50 && (
              <Tag color="geekblue" style={{ marginLeft: 8 }}>
                Отправлено полностью (только чтение)
              </Tag>
            )}
            {Number(app3Status) === 60 && (
              <Tag color="orange" style={{ marginLeft: 8 }}>
                Отправлено частично
              </Tag>
            )}
          </Title>

          <div className="app3-stats">
            <span className="pill">Строк: {totals.total}</span>
            <span className="pill" style={{ background: "#fff7e6" }}>
              Остатки по позициям: {totals.remainderCount}
            </span>
            {!readOnly && dirty && !app3SendLock && (
              <span className="pill" style={{ background: "#e6f4ff" }}>
                Черновик
              </span>
            )}
            {app3SendLock && Number(app3Status) < 50 && (
              <Tag color="gold" style={{ marginLeft: 8 }}>
                На согласовании (редактирование заблокировано)
              </Tag>
            )}
          </div>

          {/* Сводка по категориям */}
          <div style={{ marginTop: 8, marginBottom: 8 }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>
              Общий подсчёт по категориям (в базовых ЕИ)
            </div>
            <Space direction="vertical" size={4} style={{ width: "100%" }}>
              <div>
                <b>Необходимо отправить:</b>{" "}
                {Object.keys(totalsByCategory).length ? (
                  Object.entries(totalsByCategory).map(([cat, v]) => (
                    <Tag key={`p-${cat}`} color="blue" style={{ marginBottom: 6 }}>
                      {catName.get(cat) || cat}:{" "}
                      {Number(v.planned).toLocaleString("ru-RU")}{" "}
                      {String(v.unit || "").toUpperCase()}
                    </Tag>
                  ))
                ) : (
                  <span>—</span>
                )}
              </div>
              <div>
                <b>Отправлено:</b>{" "}
                {Object.keys(totalsByCategory).length ? (
                  Object.entries(totalsByCategory).map(([cat, v]) => (
                    <Tag key={`s-${cat}`} color="green" style={{ marginBottom: 6 }}>
                      {catName.get(cat) || cat}:{" "}
                      {Number(v.shipped).toLocaleString("ru-RU")}{" "}
                      {String(v.unit || "").toUpperCase()}
                    </Tag>
                  ))
                ) : (
                  <span>—</span>
                )}
              </div>
              <div>
                <b>Остаток всего:</b>{" "}
                {Object.keys(totalsByCategory).length ? (
                  Object.entries(totalsByCategory).map(([cat, v]) => (
                    <Tag key={`r-${cat}`} style={{ marginBottom: 6 }}>
                      {catName.get(cat) || cat}:{" "}
                      {Number(v.remainder).toLocaleString("ru-RU")}{" "}
                      {String(v.unit || "").toUpperCase()}
                    </Tag>
                  ))
                ) : (
                  <span>—</span>
                )}
              </div>
            </Space>
          </div>

          <div className="app3-info">
            <div>
              <Text strong>Служебная записка:</Text>{" "}
              {zapiska ? (
                <>
                  № {zapiska.id} от {fmtDateTime(zapiska.createdAt)}
                  {zapiska?.user ? (
                    <>
                      {" "}
                      — <Text>Автор:</Text>{" "}
                      {[zapiska.user.surname, zapiska.user.firstName, zapiska.user.lastName]
                        .filter(Boolean)
                        .join(" ")}
                    </>
                  ) : null}
                </>
              ) : (
                "—"
              )}
            </div>
            <div>
              <Text strong>Направление доставки:</Text>{" "}
              {directions.length ? directions.map((d) => <Tag key={d}>{d}</Tag>) : "—"}
            </div>
          </div>

          {/* Поиск + режимы */}
          <div className="app3-toolbar">
            <Space className="app3-toolbar-left" size={12} align="center" wrap>
              <Segmented
                options={["Основные", "Доп. поля"]}
                value={viewMode}
                onChange={(v) => setViewMode(v)}
              />

              {/* Только срочно — как было */}
              <Tag
                color={urgentOnly ? "red" : "default"}
                style={{ cursor: "pointer" }}
                onClick={() => setUrgentOnly((v) => !v)}
              >
                {urgentOnly ? "Показать все" : "Только срочно"}
              </Tag>

              {/* Остатки — ползунок */}
              <Space size={6} align="center">
                <Text style={{ userSelect: "none" }}>Остатки</Text>
                <Switch
                  checked={leftoversOnly}
                  onChange={setLeftoversOnly}
                  checkedChildren="вкл"
                  unCheckedChildren="выкл"
                />
              </Space>

              <Input
                allowClear
                className="app3-search"
                prefix={<SearchOutlined />}
                placeholder="Глобальный поиск по всем столбцам…"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
            </Space>

            {viewMode === "Доп. поля" && !controlsDisabled && (
              <div className="app3-bulk">
                <div className="app3-bulk-group">
                  <DatePicker
                    size="small"
                    format="DD.MM.YYYY"
                    value={zayvkaDate ? dayjs(zayvkaDate) : null}
                    onChange={(d) => setZayvkaM11Date(d ? d.toDate() : null)}
                  />
                  <Button size="small" className="btn-bulk" onClick={fillAllRequestDateToday}>
                    Заявка (дата)
                  </Button>

                  <div className="app3-bulk-group app3-bulk-transport">
                    <Input
                      size="small"
                      placeholder="Номер контейнер/автотранспорт (общий)"
                      value={bulkTransportNumber}
                      onChange={(e) => setBulkTransportNumber(e.target.value)}
                      style={{ width: 260 }}
                    />
                    <Button
                      size="small"
                      type="primary"
                      className="btn-bulk"
                      onClick={() => setAllTransport("container")}
                    >
                      Контейнер
                    </Button>
                    <Button
                      size="small"
                      type="primary"
                      className="btn-bulk"
                      onClick={() => setAllTransport("auto")}
                    >
                      Авто
                    </Button>
                  </div>
                  <DatePicker
                    size="small"
                    format="DD.MM.YYYY"
                    value={otgruzkaDate ? dayjs(otgruzkaDate) : null}
                    onChange={(d) => setOtgruzkaDate(d ? d.toDate() : null)}
                  />
                  <Button size="small" className="btn-bulk" onClick={fillAllShipmentDateToday}>
                    Отгрузка (дата)
                  </Button>
                  <Tooltip title="Отгружено = 'Объем поставки'">
                    <Button size="small" className="btn-bulk" onClick={fillAllShippedToMax}>
                      Отгружено = Объем
                    </Button>
                  </Tooltip>
                </div>
                <div className="app3-bulk-group" style={{ gap: 8, display: "flex", flexWrap: "wrap" }}>
                  <Input
                    size="small"
                    placeholder="Получатель (общий)"
                    value={bulkRecipient}
                    onChange={(e) => setBulkRecipient(e.target.value)}
                    style={{ width: 260 }}
                  />
                  <Button size="small" className="btn-bulk" onClick={setAllRecipient}>
                    Получатель
                  </Button>

                  <DatePicker
                    size="small"
                    format="DD.MM.YYYY"
                    value={bulkM11Date ? dayjs(bulkM11Date) : null}
                    onChange={(d) => setBulkM11Date(d ? d.toDate() : null)}
                  />
                  <Button size="small" className="btn-bulk" onClick={setAllM11Date}>
                    М11 (дата)
                  </Button>

                  <Input
                    size="small"
                    placeholder="М11 № (общий)"
                    value={bulkM11Number}
                    onChange={(e) => setBulkM11Number(e.target.value)}
                    style={{ width: 160 }}
                  />
                  <Button size="small" className="btn-bulk" onClick={setAllM11Number}>
                    Всем: М11 №
                  </Button>
                </div>
                <Tooltip title="Очистить все доп. поля во всех строках">
                  <Button
                    size="small"
                    danger
                    onClick={() => {
                      setRowExtras((prev) => {
                        const next = {};
                        mtrRows.forEach((r) => (next[r.key] = { ...defaultsPerRow }));
                        return next;
                      });
                    }}
                  >
                    Сбросить все доп. поля
                  </Button>
                </Tooltip>
              </div>
            )}
          </div>

          <Title level={5} style={{ margin: "8px 0 12px" }}>
            Регионы доставки: {directions.length ? directions.join(", ") : "—"}
          </Title>

          <Table
            className="app3-table"
            size="small"
            columns={columns}
            dataSource={globallyFilteredRows}
            rowKey="key"
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              showSizeChanger: true,
              pageSizeOptions: [10, 20, 50, 100],
              onChange: (page, pageSize) => setPagination({ current: page, pageSize }),
              showTotal: (total, range) => `${range[0]}–${range[1]} из ${total}`,
            }}
            scroll={{ x: "max-content", y: 420 }}
            onChange={(pag) => {
              setPagination({ current: pag.current, pageSize: pag.pageSize });
            }}
            rowClassName={(rec) => {
              const ex = rowExtras[rec.key] || {};
              const vol = parseQty(rec.supplyVolume);
              const shipped = typeof ex.shippedQty === "number" ? ex.shippedQty : -Infinity;
              const over = Number.isFinite(vol) && shipped > vol;
              const readonly = !isRowEditable(rec);
              return over
                ? "app3-row--over"
                : readonly
                ? "app3-row--readonly"
                : rec.urgent
                ? "app3-row--urgent"
                : "";
            }}
          />
        </Card>

        <div className="app3-footer">{directions[0] || "—"} © {new Date().getFullYear()}</div>
      </div>

      {/* Модалка отправки */}
      <Modal
        open={confirmSendOpen}
        title="Вы хотите сохранить и отправить?"
        onCancel={() => setConfirmSendOpen(false)}
        footer={[
          <Button
            key="yes"
            className="btn-send"
            onClick={async () => {
              setConfirmSendOpen(false);
              await doSend();
            }}
            loading={sending}
          >
            Да
          </Button>,
          <Button key="cancel" className="btn-save" onClick={() => setConfirmSendOpen(false)}>
            Отмена
          </Button>,
          <Button key="no" danger onClick={() => setConfirmSendOpen(false)}>
            Нет
          </Button>,
        ]}
        centered
      >
        После отправки статусы обновятся, и будет создана заявка на транспорт.
      </Modal>

      {/* Модалка выхода */}
      <Modal
        open={exitOpen}
        title="Выход"
        onCancel={() => setExitOpen(false)}
        footer={
          needsSave
            ? [
                <Button
                  key="yes"
                  className="btn-send"
                  onClick={async () => {
                    try {
                      await handleSave();
                    } catch {}
                    navigate("/application");
                  }}
                >
                  Да
                </Button>,
                <Button key="cancel" className="btn-save" onClick={() => setExitOpen(false)}>
                  Отмена
                </Button>,
                <Button
                  key="no"
                  className="btn-exit"
                  onClick={() => {
                    setExitOpen(false);
                    navigate("/application");
                  }}
                >
                  Нет
                </Button>,
              ]
            : [
                <Button key="yes" className="btn-exit" onClick={() => navigate("/application")}>
                  Да
                </Button>,
                <Button key="no" onClick={() => setExitOpen(false)}>
                  Нет
                </Button>,
              ]
        }
        centered
      >
        {needsSave ? "Сохранить изменения перед выходом?" : "Выйти со страницы?"}
      </Modal>

      {/* Модалка «выйти без сохранения» (если понадобится отдельно) */}
      <Modal
        open={confirmExitOpen}
        title="Выйти без сохранения?"
        onCancel={() => setConfirmExitOpen(false)}
        footer={[
          <Button
            key="yes"
            className="btn-send"
            onClick={() => {
              setConfirmExitOpen(false);
              navigate("/application");
            }}
          >
            Да
          </Button>,
          <Button key="cancel" className="btn-save" onClick={() => setConfirmExitOpen(false)}>
            Отмена
          </Button>,
          <Button key="no" danger onClick={() => setConfirmExitOpen(false)}>
            Нет
          </Button>,
        ]}
        centered
      >
        Все несохранённые изменения в строках будут потеряны.
      </Modal>
    </ConfigProvider>
  );
}
