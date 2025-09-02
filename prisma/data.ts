// Initial seed data for Prisma models

// 👤 Users
export const users = [
  {
    email: "murtaza.kapasi5253@gmail.com",
    name: "Murtaza Kapasi",
    phone: "1234567890",
    state: "active",
    terms_accepted: true,
    role: "admin",
  },
  {
    email: "bob@example.com",
    name: "Bob Smith",
    phone: "0987654321",
    state: "active",
    terms_accepted: true,
    role: "customer",
  },
];

// 🅿️ Parking Lots
export const parkingLots = [
  {
    name: "Downtown Lot",
    location: "Main Street, City Center",
  },
  {
    name: "Airport Lot",
    location: "Near International Airport",
  },
];

// 🚗 Parking Slots
// These will need lotId references when seeding (connect to parkingLots)
export const parkingSlots = [
  {
    slot_name: "A1",
    status: "available",
    // lotId will be connected dynamically in seed.ts
  },
  {
    slot_name: "A2",
    status: "occupied",
  },
  {
    slot_name: "B1",
    status: "available",
  },
];

// 📅 Bookings
// These also need relations (lotId, slotId, userId) filled dynamically
export const bookings = [
  {
    bookingTime: new Date("2025-08-20T10:00:00Z"),
    bookingTimeEnd: new Date("2025-08-20T12:00:00Z"),
    status: "confirmed",
    sessionStatus: "not_started",
  },
  {
    bookingTime: new Date("2025-08-21T15:00:00Z"),
    bookingTimeEnd: new Date("2025-08-21T17:00:00Z"),
    status: "pending",
    sessionStatus: "not_started",
  },
];
