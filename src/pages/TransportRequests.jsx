import { useEffect, useState } from "react";
import {
  Table,
  Card,
  Space,
  Button,
  Tag,
  Modal,
  Input,
  App,
  ConfigProvider,
} from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { api as apiTrans } from "../utils/ApiTransports";
import { api as apiRegions } from "../utils/ApiDirectories";
import { useNavigate } from "react-router-dom";

const STATUS = {
  10: "На согласовании",
  20: "Согласовано",
  30: "Не согласовано",
};
const statusColor = (s) =>
  ({ 10: "gold", 20: "green", 30: "red" }[Number(s)] || "default");

const toLocal = (d) => (d ? dayjs(d).format("DD.MM.YYYY HH:mm") : "—");

export default function TransportRequests() {
  const { message } = App.useApp();
  const [rows, setRows] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    try {
      setLoading(true);
      const [list, regs] = await Promise.all([
        apiTrans.list(10), // только "На согласование"
        apiRegions.getRegionsAll(),
      ]);
      setRows(list);
      setRegions(regs || []);
    } catch (e) {
      console.error(e);
      message.error("Не удалось загрузить заявки");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const regionNameByStorage = (storage) => {
    const found = regions.find(
      (r) => Array.isArray(r.codeRegion) && r.codeRegion.includes(storage)
    );
    return found?.nameRegion || storage || "—";
  };

  const columns = [
    { title: "№", dataIndex: "id", width: 70, fixed: "left" },
    {
      title: "Статус",
      dataIndex: "status",
      width: 150,
      render: (s) => <Tag color={statusColor(s)}>{STATUS[s] ?? s}</Tag>,
    },
    {
      title: "Прил. №3",
      dataIndex: ["application", "id"],
      width: 120,
      render: (id, r) =>
        id ? (
          <a
            href={`/application/app3/new/${id}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/application/app3/new/${id}`, {
                state: {
                  linkId: id,
                  zapiska: r?.application?.zapiska
                    ? { id: r.application.zapiska.id }
                    : undefined,
                },
              });
            }}
          >
            № {id}
          </a>
        ) : (
          "—"
        ),
    },
    {
      title: "Направление",
      dataIndex: "storages",
      width: 230,
      render: (arr) =>
        Array.isArray(arr) && arr.length
          ? [...new Set(arr.map(regionNameByStorage))].join(", ")
          : "—",
      ellipsis: true,
    },
    {
      title: "Объем поставки (сумма)",
      dataIndex: "supplyVolumeTotal",
      width: 170,
      align: "right",
    },
    {
      title: "Отгружено (сумма)",
      dataIndex: "shippedTotal",
      width: 150,
      align: "right",
    },
    {
      title: "Получатель",
      dataIndex: "recipientsSummary",
      width: 240,
      ellipsis: true,
    },
    {
      title: "Груз (конт./авто)",
      dataIndex: "cargoFormedSummary",
      width: 220,
      ellipsis: true,
    },
    {
      title: "Материалы",
      dataIndex: "materialsSummary",
      width: 260,
      ellipsis: true,
    },
    { title: "Создано", dataIndex: "createdAt", width: 150, render: toLocal },
    {
      title: "",
      key: "actions",
      fixed: "right",
      width: 220,
      render: (_, r) => (
        <Space size={6} wrap>
          <Button
            type="primary"
            size="small"
            icon={<CheckOutlined />}
            onClick={async () => {
              try {
                await apiTrans.approve(r.id);
                message.success("Заявка согласована");
                load();
              } catch {
                message.error("Не удалось согласовать");
              }
            }}
          >
            Согласовать
          </Button>
          <Button
            danger
            size="small"
            icon={<CloseOutlined />}
            onClick={() => {
              let reason = "";
              Modal.confirm({
                title: "Указать причину отказа",
                content: (
                  <Input.TextArea
                    autoSize
                    onChange={(e) => (reason = e.target.value)}
                    placeholder="Причина"
                  />
                ),
                okText: "Не согласовать",
                cancelText: "Отмена",
                async onOk() {
                  try {
                    await apiTrans.reject(r.id, reason);
                    message.success("Заявка отклонена");
                    load();
                  } catch {
                    message.error("Не удалось отклонить");
                  }
                },
              });
            }}
          >
            Не согласовать
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <ConfigProvider theme={{ token: { borderRadius: 8, fontSize: 12 } }}>
      <Card
        title={
          <>
            Заявки на транспорт — на согласование
            <Button type="link" icon={<ReloadOutlined />} onClick={load} />
          </>
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={loading}
          size="small"
          pagination={{ pageSize: 20 }}
          scroll={{ x: "max-content" }}
        />
      </Card>
    </ConfigProvider>
  );
}
