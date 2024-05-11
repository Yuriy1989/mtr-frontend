import { useState, useEffect } from 'react';

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable } from "@tanstack/react-table";

import { Box } from '@chakra-ui/react';

import { fakeData } from "../../pages/makeData";
import EditTable from '../editTable/editTable';
import StatusCell from '../statusCell/statusCell';
import DateCell from '../dateCell/dateCell';

const columnHelper = createColumnHelper()

const columns = [
  {
    accessorKey: 'number',
    headers: '#',
    // cell: (props) => <p>{props.getValue()}</p>
  },
  {
    accessorKey: 'codeMTR',
    headers: 'Код МТР',
  },
  {
    accessorKey: 'numberPartMTR',
    headers: 'Номер партии',
    // cell: EditTable
  },
  {
    accessorKey: 'nameMTR',
    headers: 'Наименование МТР',
    // cell: (props) => <p>{props.getValue()}</p>
  },
  columnHelper.group({
    id: 'massa',
    headers: 'masaa',
    columns: [
      {
        accessorKey: 'length',
        headers: 'Длина, м',
      },
      {
        accessorKey: 'width',
        headers: 'Ширина, м',
      },
      {
        accessorKey: 'height',
        headers: 'Высота, м',
      },
    ]
  }),

  {
    accessorKey: 'codeMTR',
    headers: 'Код МТР',
  },
  {
    accessorKey: 'codeMTR',
    headers: 'Код МТР',
  },
  // {
  //   accessorKey: 'state',
  //   headers: 'State',
  //   cell: StatusCell
  // },
  // {
  //   accessorKey: 'date',
  //   headers: 'Date',
  //   cell: DateCell
  // },
]

const TableApplication = ( datas ) => {

  // const t = tableData.data;

  console.log('tableData', datas.datasTable);
  console.log('fakeData',fakeData);
  const [data, setData] = useState(datas.datasTable);


  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    columnResizeMode: 'onChange',
    meta: {
      updateData: (rowIndex, columnId, value) =>
        setData((prev) =>
          prev.map((row, index) =>
            index === rowIndex
              ? {
                  ...prev[rowIndex],
                  [columnId]: value,
                }
              : row
          )
        ),
    }
  });

  return (
    <>
      {/* {tableData.length>1 && <p>{tableData.data[0]}</p> } */}
      {/* <p>{datasTable.data[0]?.id}</p> */}
      <Box>
        <Box className='table' w={table.getTotalSize()}>
          {table.getHeaderGroups().map((headerGroup) => (
            <Box className='tr' key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <Box className='th' w={header.getSize()} key={header.id}>
                  {header.column.columnDef.headers}
                  <Box
                    onMouseDown={header.getResizeHandler()}
                    onTouchStart={header.getResizeHandler()}
                    className={
                      `resizer ${header.column.getIsResizing() ? 'isResizing' : ''
                      }`
                    }>
                  </Box>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
        {table.getRowModel().rows.map((row) => (
          <Box className='tr' key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <Box className='td' w={cell.column.getSize()} key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </>
  );
};

export default TableApplication;