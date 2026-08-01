import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: localStorage.getItem("token") || null,

  user: JSON.parse(
    localStorage.getItem("user") || "null"
  ),

  permissions: JSON.parse(
    localStorage.getItem("user") || "null"
  )?.permissions || [],

  isAuthenticated: !!localStorage.getItem("token"),
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
  loginSuccess: (state, action) => {
    state.token = action.payload.token;
    state.user = action.payload.user;
    state.permissions = action.payload.user.permissions || [];
    state.isAuthenticated = true;

    localStorage.setItem("token", action.payload.token);
    localStorage.setItem(
      "user",
      JSON.stringify(action.payload.user)
    );
  },

  logout: (state) => {
    state.token = null;
    state.user = null;
    state.permissions = [];
    state.isAuthenticated = false;

    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
},
});

export const { loginSuccess, logout } = authSlice.actions;

export default authSlice.reducer;