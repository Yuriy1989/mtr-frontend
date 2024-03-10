import { useMemo, useState } from 'react';
import {
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import Button from '@mui/material/Button';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';
import { data } from './makeData';

const CreateOrder = () => {

  const [tableData, setTableData] = useState(data)

  const columns = useMemo(
    () => [
      {
        accessorKey: 'firstName',
        header: 'First Name',
        footer: 'First Name',
      },
      {
        accessorKey: 'lastName',
        header: 'Last Name',
        footer: 'Last Name',
      },
      {
        accessorKey: 'email',
        header: 'Email',
        footer: 'Email',
      },
      {
        accessorKey: 'city',
        header: 'City',
        footer: 'City',
      },
    ],
    [],
  );

  const table = useMaterialReactTable({
    columns,
    data,
    // enableBottomToolbar: false, //пагинация
    enableRowSelection: true,     //чекбоксы строк
    enableTopToolbar: false,      //убрать тулбар сверху
    enableColumnActions: false,   //доп кнопки над колонками
    // enableStickyHeader: true,
    // enableStickyFooter: true,
    // enablePagination: false,
    // enableColumnActions: false,
    // muiTableContainerProps: { sx: { maxHeight: '400px' } },
    // muiTableBodyCellProps: {
    //   sx: (theme) => ({
    //     backgroundColor:
    //       theme.palette.mode === 'dark'
    //         ? theme.palette.grey[900]
    //         : theme.palette.grey[50],
    //   }),
    // },
  });

  const handleSaveRow = ({
    exitEditingMode,
    row,
    values
  }) => {
    tableData[row.index] = values;

    setTableData([...tableData]);
    exitEditingMode();
  };

  return (
    <MaterialReactTable
      columns={[
        {
          accessorKey: 'firstName',
          header: 'First Name'
        }, {
          accessorKey: 'lastName',
          header: 'Last Name'
        }, {
          accessorKey: 'email',
          header: 'Email'
        }, {
          accessorKey: 'city',
          header: 'City'
        }]}
      createDisplayMode="row"
      data={tableData}
      editDisplayMode="row"
      enableEditing
      onCreatingRowSave={() => {console.log('23424')}} //написать функцию добавления строки
      onEditingRowSave={handleSaveRow}
      positionCreatingRow="top"
      renderTopToolbarCustomActions={({ table }) => (
        <Button onClick={() => table.setCreatingRow(true)}>Add</Button>
      )}
      enableRowNumbers
      enableRowSelection
      // enableTopToolbar={false}
      enableDensityToggle={false} 
      enableColumnActions={false}
      localization={MRT_Localization_RU}
      enableColumnPinning
      initialState={{
        columnPinning: {
          right: ['actions']
        },
        density: 'compact',
        pagination: {
          pageIndex: 0,
          pageSize: 25
        }
      }}
    />
  );
};

export default CreateOrder;
