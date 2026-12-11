import { createSlice } from "@reduxjs/toolkit";
const saved = (() => { try { return JSON.parse(localStorage.getItem("em_user") || "null"); } catch { return null; } })();
const slice = createSlice({
  name: "auth", initialState: { user: saved },
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user;
      localStorage.setItem("em_user", JSON.stringify(action.payload.user));
      localStorage.setItem("em_token", action.payload.token);
    },
    logout(state) {
      state.user = null; localStorage.removeItem("em_user"); localStorage.removeItem("em_token");
    }
  }
});
export const { setCredentials, logout } = slice.actions;
export default slice.reducer;
