import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  totalAmount: 0,
};

const expenseSlice = createSlice({
  name: "expenses",
  initialState,
  reducers: {
    setExpenses(state, action) {
      state.items = action.payload;
      state.totalAmount = action.payload.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      );
    },
    addExpense(state, action) {
      state.items.unshift(action.payload);
      state.totalAmount += Number(action.payload.amount || 0);
    },
    updateExpense(state, action) {
      const { id, amount, description, category } = action.payload;
      const index = state.items.findIndex((item) => item.id === id);
      if (index !== -1) {
        state.totalAmount =
          state.totalAmount -
          Number(state.items[index].amount || 0) +
          Number(amount);
        state.items[index] = { id, amount: Number(amount), description, category };
      }
    },
    deleteExpense(state, action) {
      const id = action.payload;
      const target = state.items.find((item) => item.id === id);
      if (target) {
        state.totalAmount -= Number(target.amount || 0);
        state.items = state.items.filter((item) => item.id !== id);
      }
    },
    clearExpenses(state) {
      state.items = [];
      state.totalAmount = 0;
    },
  },
});

export const expenseActions = expenseSlice.actions;
export default expenseSlice.reducer;