export interface Slot {
    id: string
    status: string
}
export interface ParkingLot {
    id: string;
    name: string;
    location: string;
    createdAt: Date | string;
    slots: Slot[];
}

export interface BookingWithRelations {
  id: string;
  createdAt: string;
  lotId: string;
  slotId: string;
  userId: string;
  bookingTime: string;
  bookingTimeEnd: string;
  status: string;
  sessionStatus: string;
  sessionStartTime: string | null;
  sessionEndTime: string | null;
  lot?: { 
    id?: string; 
    name?: string;
  };
  slot?: { 
    id?: string;
    slot_name?: string
    status?: string 
  };
  user?: { 
    name?: string,
    phone?: string, 
  };
}

export interface ParkingSlotType {
  id: string;
  lotId: string;
  slot_name: string;
  status: string;
  createdAt: string;
}