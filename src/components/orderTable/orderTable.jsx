import { useEffect, useState } from 'react';
import { read, utils, writeFile } from 'xlsx';
import { MRT_Localization_RU } from 'material-react-table/locales/ru';
import DeleteIcon from '@mui/icons-material/Delete';
import { DownloadOutlined, FileExcelOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { MaterialReactTable } from 'material-react-table';
import MuiMenuItem from '@mui/material/MenuItem';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import { Button, Modal, Spin, Layout, Typography } from "antd";
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
const { Header, Footer } = Layout;
const { Text } = Typography;

const OrderTable = ({data}) => {
  // console.log('data', data);
  const MenuItem = styled(MuiMenuItem)({
    display: 'flex',
    gap: '0.75rem',
  });

  return (
    <>
      {
        // data.codeMTR
        data.map((item) => (
          <p>{item?.codeMTR}</p>
        ))
      }

      {/* <MaterialReactTable
        columns={[
          {
            accessorKey: 'codeMTR',
            header: 'Код МТР'
          }, {
            accessorKey: 'numberPartMTR',
            header: 'Номер партии'
          }, {
            accessorKey: 'nameMTR',
            header: 'Наименование МТР'
          }, {
            accessorKey: 'nameActivity',
            editSelectOptions: dataActivities,
            editVariant: 'select',
            header: 'Объект'
          }, {
            accessorKey: 'inventoryNumber',
            header: 'Инвентарный номер объекта'
          }, {
            accessorKey: 'nameDimension',
            editSelectOptions: dimensions,
            editVariant: 'select',
            header: 'Ед.изм.'
          }, {
            accessorKey: 'amountMTR',
            header: 'Кол-во'
          }, {
            accessorKey: 'nameFilial',
            editSelectOptions: filials,
            editVariant: 'select',
            header: 'Филиал'
          }, {
            accessorKey: 'nameDelivery',
            editSelectOptions: deliveries,
            editVariant: 'select',
            header: 'Режим доставки МТР'
          }, {
            accessorKey: 'note',
            header: 'Примечание'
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
          <>
            <Box
              sx={{
                display: 'flex',
                gap: '16px',
                padding: '8px',
                flexWrap: 'wrap',
              }}
            >
              <Button onClick={handleExportData} icon={<FileExcelOutlined />}>Выгрузить в Excel</Button>
              <Button icon={<DownloadOutlined />}><label htmlFor="fileImport">Импорт из Excel</label></Button>
              <input id="fileImport" type="file" name='file' style={{ display: "none" }} onChange={handleImportData}></input>
              <Button onClick={() => table.setCreatingRow(true)} icon={<PlusOutlined />}>Добавить строку</Button>
            </Box>
          </>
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
            <Button color="error" variant="contained" onClick={deleteSelectedRow}>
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
          <>
            <Button color="success" onClick={() => { handleSaveDB() }} icon={<SaveOutlined />}>Сохранить</Button>
            {fileName && <span>&nbsp;{fileName} загружен</span>}
            {saveData && <span>&nbsp;Данные сохранены</span>}
          </>
        }
      /> */}
    </>
  )
}

export default OrderTable;