import { useMemo, useState } from 'react';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';
import ShareIcon from '@mui/icons-material/Share';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import Button from '@mui/material/Button';
import MuiMenuItem from '@mui/material/MenuItem';
import { styled } from '@mui/material/styles';
import { data } from './makeData';

const CreateOrder = () => {

  const [tableData, setTableData] = useState(data)
  const MenuItem = styled(MuiMenuItem)({
    display: 'flex',
    gap: '0.75rem',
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

  const handleSaveNewRow = ({
    table,
    row,
    values
  }) => {
    console.log('values = ', values);
    console.log('row = ', row);
    console.log('tableData', tableData);
    const result = [values, ...tableData];
    console.log('result', result);
    setTableData([...result]);
    table.setCreatingRow(null);
  };

  const deleteRow = (row) => {
    const result = tableData.filter((item, index) => index !== Number(row.id));
    setTableData([...result]);
  }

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
          accessorKey: 'state',
          editSelectOptions: [
            {
              label: 'AL',
              value: 'Alabama'
            },
            {
              label: 'AK',
              value: 'Alaska'
            },
            {
              label: 'AS',
              value: 'American Samoa'
            }
          ],
          editVariant: 'select',
          header: 'State'
        },
      ]}
      createDisplayMode="row"
      data={tableData}
      editDisplayMode="row"
      enableEditing
      enableColumnPinning
      enableRowNumbers      //автоматическая нумерация строк
      enableRowSelection    //чекбоксы для строк
      enableRowActions      //баннер для чекбоксов внизу
      enableStickyHeader    //закрепить шапку
      positionActionsColumn="last"
      positionToolbarAlertBanner="bottom"
      muiEditTextFieldProps={{ variant: 'outlined' }}
      onCreatingRowSave={handleSaveNewRow} // функцию добавления строки
      onEditingRowSave={handleSaveRow}    // функцию редактирования строки
      positionCreatingRow="top"
      renderTopToolbarCustomActions={({ table }) => (
        <Button onClick={() => table.setCreatingRow(true)}>Добавить</Button>
      )}
      // enableTopToolbar={false}
      enableDensityToggle={false}
      enableColumnActions={false}
      enableSorting={false} //отключение сортировки по столбцам
      localization={MRT_Localization_RU}
      initialState={{
        columnPinning: {
          right: ['Операции']
        },
        RowNumbers: { size: 1500 },
        density: 'compact',
        pagination: {
          pageIndex: 0,
          pageSize: 10
        },
        showGlobalFilter: true
      }}
      renderRowActionMenuItems={({
        closeMenu,
        row
      }) => [
      <MenuItem key={1} onClick={() => {
        console.info('Удалить', row);
        deleteRow(row);
        closeMenu();
      }}>
        <DeleteIcon /> Удалить
      </MenuItem>]}
    />
  );
};

export default CreateOrder;
