import { useMemo, useState, useEffect } from 'react';
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import { api } from '../utils/ApiDirectories';

//mock data - strongly typed if you are using TypeScript (optional, but recommended)
const data = [
  {
    codeMTR: 'John',
    age: 30,
    nameActivity: 'ПЭН',
  },
  {
    codeMTR: 'Sara',
    age: 25,
    nameActivity: 'ПЭН',
  },
  {
    codeMTR: 'Sara',
    age: 25,
    nameActivity: 'КР',
  },
];

const CreateOrderTest = () => {
  const [dataActivities, setDataActivities] = useState([]); //объекты

  // запрос на бекенд для выгрузки всех режимов доставки из БД
  const getActivities = () => {
    api.getActivitiesAll()
      .then(res => {
        const formattedDate = res.map((item) => {
          return {
            id: item.id,
            label: item.nameActivity,
            value: item.id,
          }
        })
        setDataActivities(formattedDate);
      })
      .catch((err) => console.log(err));
  }

  //column definitions - strongly typed if you are using TypeScript (optional, but recommended)
  const columns = useMemo(
    () => [
      {
        accessorKey: 'codeMTR',
        header: 'Код МТР',
        // muiTableHeadCellProps: { style: { color: 'green' } }, //custom props
        enableHiding: false, //disable a feature for this column
      },
      {
        accessorFn: (originalRow) => parseInt(originalRow.age), //alternate way
        id: 'age', //id required if you use accessorFn instead of accessorKey
        header: 'Age',
        // Header: <i style={{ color: 'red' }}>Age</i>, //optional custom markup
        // Cell: ({ cell }) => <i>{cell.getValue().toLocaleString()}</i>, //optional custom cell render
      },
      {
        accessorKey: 'nameActivity',
        editSelectOptions: dataActivities,
        editVariant: 'select',
        header: 'Объект'
      },
    ],
    [],
  );

  //pass table options to useMaterialReactTable
  const table = useMaterialReactTable({
    columns,
    data, //must be memoized or stable (useState, useMemo, defined outside of this component, etc.)
    enableRowSelection: true, //enable some features
    enableColumnOrdering: false, //enable a feature for all columns
    enableGlobalFilter: false, //turn off a feature
  });

  //note: you can also pass table options as props directly to <MaterialReactTable /> instead of using useMaterialReactTable
  //but the useMaterialReactTable hook will be the most recommended way to define table options

  useEffect(() => {
    // getDataOrder(idOrder);
    getActivities();
    // getDeliveriesAll();
    // getFilialsAll();
    // getDimensionsAll();
  }, [])

  return <MaterialReactTable table={table} />;
}

export default CreateOrderTest;
