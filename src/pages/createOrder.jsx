import { useState } from 'react';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  MaterialReactTable,
} from 'material-react-table';
import Button from '@mui/material/Button';
import MuiMenuItem from '@mui/material/MenuItem';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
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
    const result = [values, ...tableData];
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
      renderToolbarAlertBannerContent={() =>
        <Box sx={{
          display: 'flex',
          gap: '6px'
        }}>
          <Button color="error" variant="contained">
            Удалить выбранные строки
          </Button>
        </Box>
      }
      muiTableProps={{
        sx: {
          caption: {
            captionSide: 'top'
          }
        }
      }}
      renderCaption={() =>
        <a>Сохранить</a>
      } 
    />
  );
};

export default CreateOrder;
