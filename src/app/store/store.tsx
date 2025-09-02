import { configureStore } from '@reduxjs/toolkit';
import loadingReducer from './slices/loadingSlice';
import bookingsReducer from './slices/bookingSlice';
import slotsReducer from './slices/slotsSlice';
import notificationsReducer from './slices/notificationsSlice'

export const store = configureStore({
  reducer: {
    ui: loadingReducer,
    bookings: bookingsReducer,
    slots: slotsReducer,
    notification: notificationsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
