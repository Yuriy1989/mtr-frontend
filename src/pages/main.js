import React, { useMemo, useState, useEffect } from 'react';
import { Divider, Card } from 'antd';
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';
import { Button, Typography } from '@mui/material';
import { Bar, Doughnut, Line, Radar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement, // Для Doughnut и Pie
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  Filler,
  RadialLinearScale, // Добавляем радиальную шкалу для Radar Chart
} from 'chart.js';

// Подключаем нужные элементы для графика
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement, // Для Doughnut и Pie
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  Filler,
  RadialLinearScale // Регистрация радиальной шкалы для Radar Chart
);

const Main = () => {
  const [data, setData] = useState([]); // Для хранения данных таблицы
  const [chartData, setChartData] = useState({
    bar: {
      labels: [],
      datasets: [
        {
          label: 'Количество',
          data: [],
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1,
        },
      ],
    },
    doughnut: {
      labels: [],
      datasets: [
        {
          label: 'Объект',
          data: [],
          backgroundColor: ['#FF5733', '#33FF57', '#3357FF'],
        },
      ],
    },
    line: {
      labels: [],
      datasets: [
        {
          label: 'Количество МТР по времени',
          data: [],
          fill: false,
          borderColor: 'rgba(75, 192, 192, 1)',
          tension: 0.1,
        },
      ],
    },
    radar: {
      labels: ['Длина', 'Ширина', 'Высота', 'Масса', 'Общее количество'],
      datasets: [
        {
          label: 'МТР 1',
          data: [],
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1,
        },
      ],
    },
    pie: {
      labels: [],
      datasets: [
        {
          label: 'Транспорт',
          data: [],
          backgroundColor: ['#FF5733', '#33FF57', '#3357FF'],
        },
      ],
    },
  });

  const columns = useMemo(
    () => [
      { accessorKey: 'codeMTR', header: 'Код МТР', grow: false, size: 50, enableEditing: false },
      { accessorKey: 'numberPartMTR', header: 'Номер партии', enableEditing: false },
      { accessorKey: 'nameMTR', header: 'Наименование МТР', enableEditing: false },
      { accessorKey: 'dimension', header: 'Ед.изм.', enableEditing: false, grow: false, size: 50 },
      { accessorKey: 'activity', header: 'Объект', enableEditing: false, grow: false, size: 50 },
      { accessorKey: 'inventoryNumber', header: 'Инвентарный номер объекта', enableEditing: false, muiTableHeadCellProps: { style: { fontSize: 12 } } },
      { accessorKey: 'amountMTR', header: 'Кол-во', enableEditing: false, grow: false, size: 50 },
      { accessorKey: 'filial', header: 'Филиал' },
      { accessorKey: 'delivery', header: 'Режим доставки МТР' },
      { accessorKey: 'note', header: 'Примечание', enableEditing: false },
      {
        columns: [
          { accessorKey: 'lengthObject', header: 'Длина, м' },
          { accessorKey: 'width', header: 'Ширина, м' },
          { accessorKey: 'height', header: 'Высота, м' },
        ],
        header: 'Массогобаритные характеристики',
        id: 'lengthWidthHeight',
        muiTableHeadCellProps: { style: { fontSize: 12 } },
      },
      { accessorKey: 'massa', header: 'Вес одной единицы', grow: false, size: 50 },
      { accessorKey: 'total', header: 'Всего', grow: false, size: 50 },
      { accessorKey: 'transport', header: 'Заявка на контейнер/автотранспорт', muiTableHeadCellProps: { style: { fontSize: 12 } }, grow: false, size: 150 },
      { accessorKey: 'dateShipment', header: 'Дата отгрузки', grow: false, size: 50 },
      { accessorKey: 'format', header: 'Груз сформирован в контейнер/автотранспорт', muiTableHeadCellProps: { style: { fontSize: 12 } }, grow: false, size: 250 },
      { accessorKey: 'discarded', header: 'Отгружено', grow: false, size: 50 },
      { accessorKey: 'remainder', header: 'Остаток', grow: false, size: 50 },
      { accessorKey: 'transit', header: 'Наименование транзитного или конечного получателя груза', muiTableHeadCellProps: { style: { fontSize: 12 } }, grow: false, size: 250 },
      {
        columns: [
          { accessorKey: 'numberM11', header: '№ накладной', grow: false, size: 50 },
          { accessorKey: 'dateM11', header: 'Дата накладной', grow: false, size: 50 },
        ],
        header: 'Накладная форма № 11',
        id: 'm11',
      },
      { accessorKey: 'addNote', header: 'Примечание по доставке', grow: false, size: 50 },
    ],
    []
  );

  useEffect(() => {
    // Имитация загрузки данных
    const fetchData = () => {
      // Пример данных для таблицы
      const tableData = Array.from({ length: 50 }, (_, index) => ({
        codeMTR: `MTR${index + 1}`,
        numberPartMTR: `NP${index + 1}`,
        nameMTR: `МТР наименование ${index + 1}`,
        dimension: 'шт',
        activity: `Объект ${index + 1}`,
        inventoryNumber: `INV${index + 1}`,
        amountMTR: Math.floor(Math.random() * 1000) + 1,
        filial: `Филиал ${index + 1}`,
        delivery: 'Экспресс',
        note: `Примечание ${index + 1}`,
        lengthObject: Math.random() * 100,
        width: Math.random() * 10,
        height: Math.random() * 10,
        massa: Math.random() * 50,
        total: Math.random() * 1000,
        transport: `Транспорт ${index + 1}`,
        dateShipment: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 31) + 1).toLocaleDateString(),
        format: `Формат ${index + 1}`,
        discarded: Math.floor(Math.random() * 1000),
        remainder: Math.floor(Math.random() * 1000),
        transit: `Транзитный получатель ${index + 1}`,
        numberM11: `№ ${index + 1}`,
        dateM11: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 31) + 1).toLocaleDateString(),
        addNote: `Доп. примечание ${index + 1}`,
      }));

      setData(tableData);

      // Настройка графиков
      setChartData({
        bar: {
          labels: tableData.map(item => item.activity),
          datasets: [
            {
              label: 'Количество МТР',
              data: tableData.map(item => item.amountMTR),
              backgroundColor: 'rgba(75, 192, 192, 0.2)',
              borderColor: 'rgba(75, 192, 192, 1)',
              borderWidth: 1,
            },
          ],
        },
        doughnut: {
          labels: ['Объект 1', 'Объект 2', 'Объект 3'],
          datasets: [
            {
              data: [12, 19, 9],
              backgroundColor: ['#FF5733', '#33FF57', '#3357FF'],
            },
          ],
        },
        line: {
          labels: tableData.map(item => item.dateShipment),
          datasets: [
            {
              label: 'Количество МТР по времени',
              data: tableData.map(item => item.amountMTR),
              fill: false,
              borderColor: 'rgba(75, 192, 192, 1)',
              tension: 0.1,
            },
          ],
        },
        radar: {
          labels: ['Длина', 'Ширина', 'Высота', 'Масса', 'Общее количество'],
          datasets: [
            {
              label: 'МТР 1',
              data: [50, 10, 20, 30, 500],
              backgroundColor: 'rgba(255, 99, 132, 0.2)',
              borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 1,
            },
          ],
        },
        pie: {
          labels: ['Контейнер', 'Автотранспорт'],
          datasets: [
            {
              data: [60, 40],
              backgroundColor: ['#FF5733', '#33FF57'],
            },
          ],
        },
      });
    };

    fetchData();
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <Typography variant="h5" gutterBottom>Таблица и Аналитика</Typography>

      {/* Таблица */}
      <MaterialReactTable
        columns={columns}
        data={data}
        localization={MRT_Localization_RU}
        enableColumnFilter={false}
        enableSorting={true}
        enablePagination={true}
        enableColumnOrder={true}
      />

      {/* Графики */}
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <Card style={{ width: '400px', padding: '20px' }}>
          <Typography variant="h6">Гистограмма (Количество МТР)</Typography>
          <Bar data={chartData.bar} />
        </Card>

        <Card style={{ width: '400px', padding: '20px' }}>
          <Typography variant="h6">Кольцевой график (Объекты)</Typography>
          <Doughnut data={chartData.doughnut} />
        </Card>

        <Card style={{ width: '400px', padding: '20px' }}>
          <Typography variant="h6">Линейный график (Количество по времени)</Typography>
          <Line data={chartData.line} />
        </Card>

        <Card style={{ width: '400px', padding: '20px' }}>
          <Typography variant="h6">Радарный график</Typography>
          <Radar data={chartData.radar} />
        </Card>

        <Card style={{ width: '400px', padding: '20px' }}>
          <Typography variant="h6">Круговая диаграмма (Транспорт)</Typography>
          <Pie data={chartData.pie} />
        </Card>
      </div>
    </div>
  );
};

export default Main;
