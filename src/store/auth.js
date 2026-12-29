import { createSlice } from "@reduxjs/toolkit";

const savedToken = localStorage.getItem("token");
const savedExpiration = Number(localStorage.getItem("expirationTime"));
const isTokenValid =
  savedToken && savedExpiration && Date.now() < savedExpiration;

const initialState = {
  token: isTokenValid ? savedToken : null,
  userId: isTokenValid ? savedToken.split(".")[1] : null,
  isAuthenticated: !!isTokenValid,
  isEmailVerified: false,
  profile: {
    displayName: "",
    photoUrl: "",
  },
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login(state, action) {
      const { token, userId, expirationTime } = action.payload;
      state.token = token;
      state.userId = userId;
      state.isAuthenticated = true;
      if (expirationTime) {
        localStorage.setItem("token", token);
        localStorage.setItem("expirationTime", expirationTime.toString());
      }
    },
    logout(state) {
      state.token = null;
      state.userId = null;
      state.isAuthenticated = false;
      state.isEmailVerified = false;
      state.profile = { displayName: "", photoUrl: "" };
      localStorage.removeItem("token");
      localStorage.removeItem("expirationTime");
    },
    updateToken(state, action) {
      const { token, expirationTime } = action.payload;
      state.token = token;
      if (token) {
        state.userId = token.split(".")[1];
        state.isAuthenticated = true;
      }
      if (expirationTime) {
        localStorage.setItem("token", token);
        localStorage.setItem("expirationTime", expirationTime.toString());
      }
    },
    setProfile(state, action) {
      state.profile = action.payload;
    },
    setEmailVerified(state, action) {
      state.isEmailVerified = action.payload;
    },
  },
});

export const authActions = authSlice.actions;
export default authSlice.reducer;