import { Table, Typography, Button } from 'antd';
import { useEffect, useState } from 'react';
const { Text } = Typography;

const columns = [
  {
    title: '№ п/п',
    dataIndex: 'number',
    key: 'number',
  },
  {
    title: 'Код МТР',
    dataIndex: 'codeMTR',
    key: 'codeMTR',
    render: (text) => <Text copyable>{text}</Text>,
    sorter: (a,b) => a.codeMTR - b.codeMTR
  },
  {
    title: 'Номер партии',
    dataIndex: 'numberPartMTR',
    key: 'numberPartMTR',
    render: (text) => <Text copyable>{text}</Text>
  },
  {
    title: 'Наименование МТР',
    dataIndex: 'nameMTR',
    key: 'nameMTR',
    render: (text) => <Text copyable>{text}</Text>,
    filters: [
      {
        text: 'nameMTR',
        value: 'nameMTR',
      }
    ],
    onFilter: (value, item) => item.nameMTR.includes(value),
  },
  {
    title: 'Массогобаритные характеристики',
    dataIndex: 'nameActivity',
    key: 'nameActivity',
  },
  {
    title: 'Единицы измерения',
    dataIndex: 'nameDimension',
    key: 'nameDimension',
  },
  {
    title: 'Объект',
    dataIndex: 'nameActivity',
    key: 'nameActivity',
  },
  {
    title: 'Инвентарный номер объекта',
    dataIndex: 'inventoryNumber',
  },
  {
    title: 'Единицы измерения',
    dataIndex: 'nameDimension',
    key: 'nameDimension',
  },
  {
    title: 'Количество',
    dataIndex: 'amountMTR',
    key: 'amountMTR',
  },
  {
    title: 'Вес одной единицы',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Всего',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Дата заявки на отгрузку',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Заявка на контейнер/автотранспорт',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Дата отгрузки',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Груз сформирован в контейнер/автотранспорт',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Отгружено',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Остаток',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Наименование транзитного или конечного получателя груза',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Наименование филиала получателя',
    dataIndex: 'nameFilial',
    key: 'nameFilial',
  },
  {
    title: 'Накладная форма М11',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Приоритет',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Примечание по доставке',
    dataIndex: '-----------------',
    key: 'amountMTR',
  },
  {
    title: 'Общие примечание',
    dataIndex: 'note',
    key: 'note',
  },
  {
    title: 'Заполняется транзитным участком, базой УМТСиК',
    dataIndex: 'nameDelivery',
    key: 'nameDelivery',
  },
]

const Application = () => {
  const [test, setTest] = useState([]); //test
  const [loadings, setLoadings] = useState([]);//состояние кнопка загрузки

  const enterLoading = (index) => {
    setLoadings((prevLoadings) => {
      const newLoadings = [...prevLoadings];
      newLoadings[index] = true;
      return newLoadings;
    });
    setTimeout(() => {
      setLoadings((prevLoadings) => {
        const newLoadings = [...prevLoadings];
        newLoadings[index] = false;
        return newLoadings;
      });
    }, 6000);
  };

  const createTable = () => {
    const table = [];
    for(let i=0; i <= 10; i++) {
      table.push({
        key: `${i}`,
        number: 'John Brown',
        codeMTR: 32 + i,
        numberPartMTR: 'New York No.',
        nameMTR: `New York No. ${i} Lake Park`,
        nameActivity: 'nameActivity',
        numberActivity: 'numberActivity',
        nameDimension: 'nameDimension',
        amountMTR: 'amountMTR',
        nameFilial: 'nameFilial',
        nameDelivery: 'nameDelivery',
        note: 'note',
      });
    }
   setTest(table)
  }

  useEffect(() => {
    createTable();
  }, [])

  return (
    <>
      <Table
        dataSource={test}
        columns={columns}
        pagination={false}
      />
      <Button type='primary' loading={loadings[0]} onClick={() => enterLoading(0)}>Сохранить</Button>
    </>
  )
}

export default Application;