// src/pages/showApplication.jsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Table,
  Divider,
  Space,
  Button,
  Modal,
  Tag,
  Card,
  ConfigProvider,
  App,
  Tooltip,
} from "antd";
import {
  DeleteOutlined,
  FileExcelOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { api as apiApp } from "../utils/ApiApplications";
import { api as apiRegions } from "../utils/ApiDirectories";
import { api as apiApplications } from "../utils/ApiApplications";
import { api as apiMtrList } from "../utils/ApiMtrList";
import exportApp3Excel from "../utils/export/exportApp3Excel";
import {
  STATUS_FOR_APP3,
  statusColor,
  normalizeStatus,
} from "../constants/status";
import { ROLE_IDS } from "../constants/rules";
import "../theme/Application.css";

const toLocalDate = (d) => (d ? dayjs(d).format("DD.MM.YYYY") : "—");

const fullName = (u) => {
  if (!u) return "—";
  const { surname, firstName, lastName, email, username, id } = u;
  const fio = [surname, firstName, lastName].filter(Boolean).join(" ");
  return fio || email || username || `ID ${id}`;
};

const TR_STATUS = {
  10: "На согласовании",
  20: "Согласовано",
  30: "Не согласовано",
};
const trStatusColor = (s) =>
  ({ 10: "gold", 20: "green", 30: "red" }[Number(s)] || "default");

export default function ShowApplications() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { message: antdMsg } = App.useApp();
  const userData = useSelector((s) => s.users.userData);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteRecord, setDeleteRecord] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const hasEditRole = Array.isArray(userData?.roles)
    ? userData.roles.map(Number).includes(ROLE_IDS.REDAKTOR)
    : false;
  const currentUserId = Number(userData?.id || userData?.user?.id || 0);

  const load = async () => {
    try {
      setLoading(true);
      const [apps, regs] = await Promise.all([
        apiApp.getApplications(), // БЭК отдает детализированные записи
        apiRegions.getRegionsAll(),
      ]);

      const regionNameByStorageLocal = (storage, regionsArr) => {
        if (!storage || !Array.isArray(regionsArr)) return null;
        const found = regionsArr.find(
          (r) => Array.isArray(r.codeRegion) && r.codeRegion.includes(storage)
        );
        return found?.nameRegion || null;
      };

      const formatted = (apps || []).map((x, idx) => {
        const a = x.application || {};
        const z = x.zapiska || {};
        const u = z.user || null;

        const directionNames = (x.storages || [])
          .map((s) => regionNameByStorageLocal(s, regs))
          .filter(Boolean);
        const direction = directionNames.length
          ? [...new Set(directionNames)].join(", ")
          : "—";

        // бэк вернёт последний транспорт + количество волн
        const tr = x.transport || null; // { id, status, rejectReason, wave? }
        const waves = Number(x.transportCount || x.waves || 0) || (tr ? 1 : 0);

        return {
          key: a.id,
          idx: idx + 1,
          applicationId: a.id,
          appStatus: normalizeStatus(a.status),
          appCreatedAt: a.createdAt,
          appUpdatedAt: a.updatedAt,
          appRowsCount: x.rowsCount ?? 0,
          remainderCount: x.remainderCount ?? 0, // кол-во позиций с остатком (бэк добавляет)

          zapiskaId: z?.id ?? null,
          zapStatus: normalizeStatus(z?.status),
          zapCreatedAt: z?.createdAt ?? null,
          zapAuthor: u ? fullName(u) : "—",

          direction,
          transport: tr
            ? {
                id: tr.id,
                status: tr.status,
                reason: tr.rejectReason || "",
                wave: tr.wave || null,
              }
            : null,
          waves, // всего волн (заявок)
        };
      });

      setRows(formatted);
    } catch (e) {
      console.error(e);
      antdMsg.error("Не удалось загрузить список приложений");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEditApp3 = async (zapiskaId) => {
    if (!zapiskaId) return antdMsg.warning("Нет id служебной записки");
    if (!Number.isInteger(currentUserId) || currentUserId < 1) {
      return antdMsg.error("Не найден ID пользователя. Перезайдите в систему.");
    }
    try {
      await apiApp.saveAppendix3({
        zapiskaId,
        userId: currentUserId,
        items: [],
      });
      antdMsg.success("Статус Прил. №3 и связанных записей установлен на 40");
      load();
    } catch (e) {
      console.error(e);
      antdMsg.error("Не удалось перевести в статус 40");
    }
  };

  const handleDeleteApp3 = async (appId, appStatus) => {
    if (!appId) return antdMsg.warning("Не найден ID Приложения №3");
    if (normalizeStatus(appStatus) >= 50)
      return antdMsg.warning(
        "Нельзя удалять отправленные приложения (статус ≥ 50)."
      );

    setDeleteRecord({ appId, appStatus });
    setDeleteOpen(true);
  };

  const exportOneApp = async (r) => {
    try {
      const zapiskaId = r?.zapiskaId;
      const app3Id = r?.applicationId;
      if (!zapiskaId || !app3Id) {
        return antdMsg.warning("Нет zapiskaId или applicationId для экспорта.");
      }

      const mtrList = await apiMtrList.getMtrListForIdApp(zapiskaId);
      const appData = await apiApplications.getAppendix3ByZapiska(zapiskaId);
      const savedRows = appData?.data?.rows || [];

      const toBool = (v) => {
        if (typeof v === "boolean") return v;
        if (typeof v === "number") return v !== 0;
        if (typeof v === "string") {
          const s = v.trim().toLowerCase();
          return (
            s !== "" && s !== "0" && s !== "false" && s !== "нет" && s !== "no"
          );
        }
        return false;
      };

      const baseRows = (mtrList || []).map((row, idx) => {
        const v = row?.vl06 || {};
        return {
          key: row.id ?? idx,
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
        };
      });

      const defaultsPerRow = {
        shipmentRequestDate: null,
        transportRequest: null,
        transportNumber: "",
        shipmentDate: null,
        recipientName: "",
        m11Date: null,
        m11Number: "",
        shippedQty: null,
        note: "",
      };

      const extras = baseRows.reduce((acc, r) => {
        acc[r.key] = { ...defaultsPerRow };
        return acc;
      }, {});

      for (const r2 of savedRows) {
        const key = r2?.mtrList?.id;
        if (!key) continue;
        const shippedRaw = r2?.discarded;
        const shipped =
          shippedRaw != null && shippedRaw !== ""
            ? Number(String(shippedRaw).replace(/\s/g, "").replace(",", "."))
            : null;

        extras[key] = {
          shipmentRequestDate: r2?.dateRequest || null,
          transportRequest: r2?.format || null,
          transportNumber: r2?.transportNumber || "",
          shipmentDate: r2?.dateShipment || null,
          recipientName: r2?.transit || "",
          m11Date: r2?.dateM11 || null,
          m11Number: r2?.numberM11 || "",
          shippedQty: Number.isFinite(shipped)
            ? shipped
            : shipped === 0
            ? 0
            : null,
          note: r2?.addNote || "",
        };
      }

      const datasetWithExtras = baseRows.map((row) => ({
        ...row,
        __extras: extras[row.key] || {},
      }));

      await exportApp3Excel(datasetWithExtras, {
        filename: `Приложение_3_${zapiskaId}.xlsx`,
        meta: { zapiskaId, app3Id },
      });

      antdMsg.success("Экспортировано в Excel");
    } catch (e) {
      console.error(e);
      antdMsg.error("Не удалось экспортировать Приложение № 3");
    }
  };

  const columns = [
    { title: "№", dataIndex: "idx", width: 64, fixed: "left", align: "center" },
    {
      title: "Приложение № 3",
      key: "appIdDate",
      width: 220,
      render: (_, r) => {
        const num = r.applicationId ? `№ ${r.applicationId}` : "—";
        const dt = r.appCreatedAt ? toLocalDate(r.appCreatedAt) : "—";
        return (
          <a
            className="z-link"
            href={`/application/app3/new/${r.applicationId}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/application/app3/new/${r.applicationId}`, {
                state: {
                  linkId: r.applicationId,
                  zapiska: { id: r.zapiskaId },
                },
              });
            }}
            title={`Открыть Приложение №3 №${r.applicationId}`}
          >
            {num} от {dt}
          </a>
        );
      },
    },

    {
      title: "Статус Прил. №3",
      dataIndex: "appStatus",
      width: 160,
      render: (s) => (
        <Tag color={statusColor(s)}>{STATUS_FOR_APP3[s] ?? s}</Tag>
      ),
      sorter: (a, b) => a.appStatus - b.appStatus,
    },

    {
      title: "Заявка на транспорт",
      key: "transport",
      width: 260,
      render: (_, r) => {
        const st = r.transport?.status;
        const text = st ? TR_STATUS[st] || st : "—";
        const color = trStatusColor(st);
        return (
          <Space size={6} wrap>
            <Tag color={color}>{text}</Tag>
            {r.transport?.wave != null && (
              <Tag>Итерация #{r.transport.wave}</Tag>
            )}
            {r.transport?.status === 30 && r.transport?.reason ? (
              <Tooltip title={r.transport.reason}>
                <Tag color="red-inverse">Причина</Tag>
              </Tooltip>
            ) : null}
            {r.waves > 1 && <Tag color="blue">Всего заявок: {r.waves}</Tag>}
          </Space>
        );
      },
    },

    {
      title: "Обновлено",
      dataIndex: "appUpdatedAt",
      width: 130,
      render: (v) => toLocalDate(v),
      sorter: (a, b) => new Date(a.appUpdatedAt) - new Date(b.appUpdatedAt),
      align: "center",
    },

    {
      title: "Служебная записка",
      key: "zapiska",
      width: 200,
      render: (_, r) => {
        const num = r.zapiskaId ? `№ ${r.zapiskaId}` : "—";
        const dt = r.zapCreatedAt ? toLocalDate(r.zapCreatedAt) : "—";
        return (
          <span>
            {num} от {dt}
          </span>
        );
      },
    },

    {
      title: "Автор служебки",
      dataIndex: "zapAuthor",
      width: 240,
      ellipsis: true,
    },

    {
      title: "Направление",
      dataIndex: "direction",
      width: 240,
      ellipsis: true,
    },

    {
      title: "Остатки",
      dataIndex: "remainderCount",
      width: 110,
      align: "center",
      render: (n) =>
        n > 0 ? <Tag color="orange">Есть: {n}</Tag> : <Tag>Нет</Tag>,
    },

    {
      title: "",
      key: "actions",
      fixed: "right",
      width: 360,
      render: (_, r) => (
        <Space size={6} wrap className="actions-cell">
          <Button
            size="small"
            className="btn-excel"
            icon={<FileExcelOutlined />}
            onClick={() => exportOneApp(r)}
            title="Экспортировать в Excel"
          >
            Excel
          </Button>

          {r.remainderCount > 0 && (
            <Button
              size="small"
              onClick={() =>
                navigate(`/application/app3/new/${r.applicationId}`, {
                  state: {
                    linkId: r.applicationId,
                    zapiska: { id: r.zapiskaId },
                    leftoversOnly: true,
                  },
                })
              }
              title="Показать только позиции с остатком"
            >
              Продолжить отгрузку
            </Button>
          )}

          {hasEditRole && (
            <Button
              size="small"
              className="btn-edit"
              onClick={() => handleEditApp3(r.zapiskaId)}
              title="Перевести статусы на 40 (Редактировать)"
            >
              Редактировать
            </Button>
          )}
          <Button
            danger
            size="small"
            className="btn-delete"
            icon={<DeleteOutlined />}
            title="Удалить Приложение №3"
            disabled={normalizeStatus(r.appStatus) >= 50}
            onClick={() => handleDeleteApp3(r.applicationId, r.appStatus)}
          >
            Удалить
          </Button>
        </Space>
      ),
    },
  ];

  const counters = useMemo(() => {
    const map = new Map();
    for (const r of rows) {
      map.set(r.appStatus, (map.get(r.appStatus) || 0) + 1);
    }
    return map;
  }, [rows]);

  return (
    <ConfigProvider
      theme={{
        token: { borderRadius: 8, fontSize: 12 },
        components: {
          Table: {
            cellPaddingBlockSM: 4,
            cellPaddingInlineSM: 6,
            headerBg: "#fafafa",
            headerSplitColor: "#f0f0f0",
            rowHoverBg: "#f5faff",
          },
          Input: { controlHeight: 28 },
        },
      }}
    >
      <Divider orientation="left" style={{ marginBottom: 8 }}>
        Приложение № 3 — список
        <Button
          type="link"
          icon={<ReloadOutlined />}
          onClick={load}
          style={{ marginLeft: 8, padding: 0 }}
        >
          Обновить
        </Button>
      </Divider>

      <Card className="zapiski-card" bordered>
        <Space size="small" wrap style={{ width: "100%", marginBottom: 8 }}>
          {Object.entries(STATUS_FOR_APP3).map(([code, label]) => {
            const c = Number(code);
            const count = counters.get(c) || 0;
            return (
              <Tag
                key={code}
                color={statusColor(c)}
                style={{ padding: "2px 8px" }}
              >
                {label}: {count}
              </Tag>
            );
          })}
          <Tag style={{ padding: "2px 8px" }}>Всего: {rows.length}</Tag>
        </Space>

        <Table
          className="zapiski-table z-compact"
          columns={columns}
          dataSource={rows}
          rowKey="key"
          size="small"
          bordered={false}
          loading={loading}
          tableLayout="fixed"
          sticky
          pagination={{ pageSize: 20, showSizeChanger: true }}
          scroll={{ x: "max-content" }}
        />
      </Card>
      <Modal
        open={deleteOpen}
        title="Удалить Приложение №3?"
        onCancel={() => {
          setDeleteOpen(false);
          setDeleteRecord(null);
        }}
        footer={[
          <Button
            key="yes"
            className="btn-send"
            loading={deleting}
            onClick={async () => {
              if (!deleteRecord?.appId) return;
              try {
                setDeleting(true);
                await apiApp.deleteApp3(deleteRecord.appId);
                antdMsg.success("Приложение №3 удалено. Статусы обновлены.");
                setDeleteOpen(false);
                setDeleteRecord(null);
                load();
              } catch (e) {
                console.error(e);
                antdMsg.error("Ошибка при удалении Приложения №3");
              } finally {
                setDeleting(false);
              }
            }}
          >
            Да
          </Button>,
          <Button
            key="cancel"
            className="btn-save"
            onClick={() => {
              setDeleteOpen(false);
            }}
          >
            Отмена
          </Button>,
          <Button
            key="no"
            danger
            onClick={() => {
              setDeleteOpen(false);
              setDeleteRecord(null);
            }}
          >
            Нет
          </Button>,
        ]}
        centered
      >
        Действие необратимо. Запись будет удалена.
      </Modal>
    </ConfigProvider>
  );
}
