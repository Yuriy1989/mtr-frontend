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

  const handleSaveNewRow = ({
    // exitEditingMode,
    row,
    values
  }) => {
    console.log('values = ', values );
    console.log('row = ', row );
    // exitEditingMode();
    // tableData[row.index] = values;
    // setTableData([...tableData]);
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
      muiEditTextFieldProps={{variant: 'outlined'}}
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
        RowNumbers:{ size: 1500} ,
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
      }) => [<MenuItem key={1} onClick={() => {
        console.info('View Profile', row);
        closeMenu();
      }}>
              <AccountCircleIcon /> View Profile
            </MenuItem>, <MenuItem key={2} onClick={() => {
        console.info('Удалить', row);
        deleteRow(row);
        closeMenu();
      }}>
              <DeleteIcon /> Удалить
            </MenuItem>, <MenuItem key={3} onClick={() => {
        console.info('Share', row);
        closeMenu();
      }}>
              <ShareIcon /> Share
            </MenuItem>]}
    />
  );
};

export default CreateOrder;
