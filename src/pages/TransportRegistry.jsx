import { useEffect, useState } from "react";
import { Table, Card, Tag, App, Button } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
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

export default function TransportRegistry() {
  const { message } = App.useApp();
  const [rows, setRows] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(false);
  const load = async () => {
    try {
      setLoading(true);
      const [list, regs] = await Promise.all([
        apiTrans.list(),
        apiRegions.getRegionsAll(),
      ]);
      setRows(list);
      setRegions(regs || []);
    } catch (e) {
      console.error(e);
      message.error("Не удалось загрузить реестр");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const navigate = useNavigate();

  const regionNameByStorage = (s) => {
    const found = regions.find(
      (r) => Array.isArray(r.codeRegion) && r.codeRegion.includes(s)
    );
    return found?.nameRegion || s || "—";
  };

  const columns = [
    { title: "№", dataIndex: "id", width: 80, fixed: "left" },
    {
      title: "Статус",
      dataIndex: "status",
      width: 160,
      render: (s) => <Tag color={statusColor(s)}>{STATUS[s] ?? s}</Tag>,
    },
    {
      title: "Причина отказа",
      dataIndex: "rejectReason",
      width: 240,
      ellipsis: true,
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
      width: 260,
      ellipsis: true,
      render: (arr) =>
        Array.isArray(arr) && arr.length
          ? [...new Set(arr.map(regionNameByStorage))].join(", ")
          : "—",
    },
    {
      title: "Объем поставки (сумма)",
      dataIndex: "supplyVolumeTotal",
      width: 180,
      align: "right",
    },
    {
      title: "Отгружено (сумма)",
      dataIndex: "shippedTotal",
      width: 160,
      align: "right",
    },
    {
      title: "Получатель",
      dataIndex: "recipientsSummary",
      width: 260,
      ellipsis: true,
    },
    {
      title: "Груз (конт./авто)",
      dataIndex: "cargoFormedSummary",
      width: 240,
      ellipsis: true,
    },
    {
      title: "Материалы",
      dataIndex: "materialsSummary",
      width: 260,
      ellipsis: true,
    },
    { title: "Создано", dataIndex: "createdAt", width: 160, render: toLocal },
    { title: "Обновлено", dataIndex: "updatedAt", width: 160, render: toLocal },
  ];

  return (
    <Card
      title={
        <>
          Заявки на транспорт — реестр{" "}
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
  );
}
