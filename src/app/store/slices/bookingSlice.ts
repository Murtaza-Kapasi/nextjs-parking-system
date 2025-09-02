import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { BookingWithRelations } from "@/types/parking";

// export interface Booking {
//   id: string;
//   lotId: string;
//   slotId: string;
//   userId: string;
//   bookingTime: Date;
//   bookingTimeEnd: Date;
//   status: "ACTIVE" | "CANCELLED" | "COMPLETED";
//   parkingLot?: {
//     id: string;
//     name: string;
//     location: string;
//   };
//   parkingSlot?: {
//     id: string;
//     slot_name: string;
//   };
// }

interface BookingState {
  allBookings: BookingWithRelations[]; 
  userBookings: BookingWithRelations[];
}

const initialState: BookingState = {
  allBookings: [],
  userBookings: [],
};

const bookingsSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {
    setAllBookings: (state, action: PayloadAction<BookingWithRelations[]>) => {
      state.allBookings = action.payload;
    },
    setUserBookings: (state, action: PayloadAction<BookingWithRelations[]>) => {
      state.userBookings = action.payload;
    },
    addBooking: (state, action: PayloadAction<BookingWithRelations>) => {
      state.allBookings.unshift(action.payload);
      state.userBookings.unshift(action.payload);
    },
    updateBookingById: (state, action: PayloadAction<BookingWithRelations>) => {
      // update in allBookings
      const idx = state.allBookings.findIndex(b => b.id === action.payload.id);
      if (idx !== -1) state.allBookings[idx] = action.payload;

      // update in userBookings
      const uidx = state.userBookings.findIndex(b => b.id === action.payload.id);
      if (uidx !== -1) state.userBookings[uidx] = action.payload;
    },
    cancelBookingById: (state, action: PayloadAction<{ bookingId: string }>) => {
      // just mark status as Cancelled, don’t remove it
      const idx = state.allBookings.findIndex(b => b.id === action.payload.bookingId);
      if (idx !== -1) state.allBookings[idx].status = "Cancelled";

      const uidx = state.userBookings.findIndex(b => b.id === action.payload.bookingId);
      if (uidx !== -1) state.userBookings[uidx].status = "Cancelled";
    },
  },
});

export const { setAllBookings, setUserBookings, addBooking, updateBookingById, cancelBookingById } =
  bookingsSlice.actions;
export default bookingsSlice.reducer;