
import { createSlice } from "@reduxjs/toolkit";

// Convert API permission objects into permission-name strings.
// Also supports existing string-based permission data.
const normalizePermissions = (permissions = []) =>
  permissions
    .map((permission) =>
      typeof permission === "string" ? permission : permission?.name
    )
    .filter(Boolean);

const savedUser = JSON.parse(localStorage.getItem("user") || "null");

const initialState = {
  token: localStorage.getItem("token") || null,
  user: savedUser,
  permissions: normalizePermissions(savedUser?.permissions || []),
  permissionSets: savedUser?.permissionSets || [],
  isAuthenticated: !!localStorage.getItem("token"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    loginSuccess: (state, action) => {
      state.token = action.payload.token;

      const user = action.payload.user || {};
      const permissionDetails = user.permissionDetails || user.permissions || [];

      state.permissions = normalizePermissions(user.permissions || []);
      state.permissionSets = user.permissionSets || [];

      state.user = {
        ...user,
        permissions: state.permissions,
        permissionDetails,
        permissionSets: state.permissionSets,
      };

      state.isAuthenticated = true;

      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("user", JSON.stringify(state.user));
    },

    setEffectivePermissions: (state, action) => {
      const data = action.payload;

      state.permissions = normalizePermissions(data.permissions || []);
      state.permissionSets = data.permissionSets || [];

      state.user = {
        ...state.user,
        role: data.role || state.user?.role || null,
        permissions: state.permissions,
        permissionDetails: data.permissions || [],
        permissionSets: state.permissionSets,
      };

      localStorage.setItem("user", JSON.stringify(state.user));
    },

    logout: (state) => {
      state.token = null;
      state.user = null;
      state.permissions = [];
      state.permissionSets = [];
      state.isAuthenticated = false;

      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },
});

export const {
  loginSuccess,
  setEffectivePermissions,
  logout,
} = authSlice.actions;

export default authSlice.reducer;
