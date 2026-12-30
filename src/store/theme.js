import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isDark: false,
  isPremiumActivated: false,
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    activatePremium(state) {
      state.isPremiumActivated = true;
    },
    toggleTheme(state) {
      state.isDark = !state.isDark;
    },
  },
});

export const themeActions = themeSlice.actions;
export default themeSlice.reducer;
