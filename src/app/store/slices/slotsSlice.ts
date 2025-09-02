import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ParkingSlotType as ParkingSlot } from "@/types/parking";

interface SlotsState {
  slots: ParkingSlot[];
}

const initialState: SlotsState = {
  slots: [],
};

const slotsSlice = createSlice({
  name: "slots",
  initialState,
  reducers: {
    setSlots: (state, action: PayloadAction<ParkingSlot[]>) => {
      state.slots = action.payload;
    },
    addSlot: (state, action: PayloadAction<ParkingSlot>) => {
      state.slots.push(action.payload);
    },
    updateSlotStatus: (
      state,
      action: PayloadAction<{ slotId: string; status: "Available" | "Reserved" | "Booked" }>
    ) => {
      const slot = state.slots.find((s) => s.id === action.payload.slotId);
      if (slot) {
        slot.status = action.payload.status;
      }
    },
    updateSlot: (state, action: PayloadAction<ParkingSlot>) => {
      const idx = state.slots.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.slots[idx] = action.payload;
      }
    },
  },
});

export const { setSlots, addSlot, updateSlotStatus, updateSlot } = slotsSlice.actions;
export default slotsSlice.reducer;
