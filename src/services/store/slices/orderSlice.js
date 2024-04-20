import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  value: 0,
  orderName: {}
}

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    createOrder: (state, action) => {
      state.orderName = action.payload
    },
    increment: (state) => {
      state.value +=1
    },
    decrement: (state) => {
      state.value -=1
    },
  },
})

export const { createOrder, increment, decrement } = orderSlice.actions
export default orderSlice.reducer
