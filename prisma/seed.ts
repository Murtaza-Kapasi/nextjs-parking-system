import { PrismaClient } from "@prisma/client";
import { users, parkingLots, parkingSlots, bookings } from "./data";

const prisma = new PrismaClient();

async function main() {
  // Create users
  const createdUsers = await Promise.all(
    users.map((u) => prisma.user.create({ data: u }))
  );

  // Create parking lots
  const createdLots = await Promise.all(
    parkingLots.map((l) => prisma.parking_lots.create({ data: l }))
  );

  // Create parking slots (attach lotId to each)
  const createdSlots = [];
  for (let i = 0; i < parkingSlots.length; i++) {
    const lot = createdLots[i % createdLots.length]; // distribute slots across lots
    const slot = await prisma.parking_slots.create({
      data: { ...parkingSlots[i], lotId: lot.id },
    });
    createdSlots.push(slot);
  }

  // Create bookings (attach userId, lotId, slotId)
  for (let i = 0; i < bookings.length; i++) {
    const user = createdUsers[i % createdUsers.length];
    const lot = createdLots[i % createdLots.length];
    const slot = createdSlots[i % createdSlots.length];

    await prisma.bookings.create({
      data: {
        ...bookings[i],
        userId: user.id,
        lotId: lot.id,
        slotId: slot.id,
      },
    });
  }

  console.log("✅ Seed data inserted successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
