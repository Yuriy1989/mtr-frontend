import { Menu, MenuButton, MenuItem, MenuList } from "@chakra-ui/react";
import { usStates } from "../../pages/makeData";

const StatusCell = ({getValue, row, column, table}) => {

  const state = getValue() || {};
  const { updateData } = table.options.meta

  return (
    <Menu isLazy offset={[0, 0]} flip={false} autoSelect={false}>
      <MenuButton
        h='100%'
        w='100%'
        textAlign='left'
        p={1.5}
        bg={"transparent"}
        color='gray.900'
      >
        {state}
      </MenuButton>
      <MenuList>
        {usStates.map((state, index) =>
           <MenuItem
            onClick={ () => updateData(row.index, column.id, state)}
            key={index}
           >{state}</MenuItem>
        )}
      </MenuList>
    </Menu >
  )
}

export default StatusCell;