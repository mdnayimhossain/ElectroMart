import { createSlice } from "@reduxjs/toolkit";
const load = () => { try { return JSON.parse(localStorage.getItem("em_cart") || "[]"); } catch { return []; } };
const slice = createSlice({
  name: "cart", initialState: { items: load() },
  reducers: {
    addItem(state, action) {
      const p = action.payload;
      const id = p._id || p.id;
      const found = state.items.find(x => x._id === id);
      if (found) found.quantity = Math.min(found.quantity + 1, p.stock || 99);
      else state.items.push({ ...p, _id: id, quantity: 1 });
      localStorage.setItem("em_cart", JSON.stringify(state.items));
    },
    removeItem(state, action) {
      state.items = state.items.filter(x => x._id !== action.payload);
      localStorage.setItem("em_cart", JSON.stringify(state.items));
    },
    setQuantity(state, action) {
      const item = state.items.find(x => x._id === action.payload.id);
      if (item) item.quantity = Math.max(1, Math.min(Number(action.payload.quantity), item.stock || 99));
      localStorage.setItem("em_cart", JSON.stringify(state.items));
    },
    clearCart(state) { state.items = []; localStorage.removeItem("em_cart"); }
  }
});
export const { addItem, removeItem, setQuantity, clearCart } = slice.actions;
export default slice.reducer;
