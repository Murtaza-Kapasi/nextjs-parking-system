import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Notification {
  type: string;
  message: string;
}

const initialState: Notification[] = [];

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.push(action.payload);
    },
    clearNotifications: () => [],
  },
});

export const { addNotification, clearNotifications } = notificationsSlice.actions;
export default notificationsSlice.reducer;
