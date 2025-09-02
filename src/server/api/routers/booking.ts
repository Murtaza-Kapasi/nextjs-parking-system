import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import {ee} from '@/server/api/ee'
import { prisma } from "@/lib/prisma";

export const bookingsRouter = createTRPCRouter({
   createBooking: protectedProcedure
   .input(z.object({
      lotId: z.string(),
      slotId: z.string(),
      userId: z.string(),
      bookingTime: z.coerce.date(),
      bookingTimeEnd: z.coerce.date(),
   }))
   .mutation(async ({ ctx, input }) => {
      try {
         const booking = await ctx.prisma.booking.create({
            data: {
               lotId: input.lotId,
               slotId: input.slotId,
               userId: input.userId,
               bookingTime: input.bookingTime,
               bookingTimeEnd: input.bookingTimeEnd,
               status: "active",
               sessionStatus: "not_started",
            },
            include: {
               slot: true,
               lot: true,
               user: true,
            },
         });

         await ctx.prisma.parkingSlot.update({
            where: { id: input.slotId },
            data: { status: "Reserved" },
         });

         ee.emit("notification", {
            type: "BOOKING_CREATED",
            message: `New booking: ${booking.slot.slot_name} in ${booking.lot.name} by ${booking.user.email}`,
         });
         console.log("📤 Notification emitted!")
         
         return booking;
      } catch (error) {
         console.error("CreateBooking Error:", error); // 👈 will show exact reason
         throw error;
      }
   }),

   startBooking: protectedProcedure
   .input(z.object({ bookingId: z.string() }))
   .mutation(async ({ input }) => {
      return prisma.$transaction(async (tx) => {
         const booking = await tx.booking.update({
            where: { id: input.bookingId },
            data: {
               status: "ongoing",
               sessionStartTime: new Date(),
            },
         });
      
         await tx.parkingSlot.update({
            where: { id: booking.slotId },
            data: { status: "Booked" },
         });
         return booking;
      });
   }),

   cancelBooking: protectedProcedure
   .input(z.object({ bookingId: z.string() }))
   .mutation(async ({ input }) => {
      return prisma.$transaction(async (tx) => {
         const booking = await tx.booking.update({
            where: { id: input.bookingId },
            data: { status: "cancelled" },
         });

         await tx.parkingSlot.update({
            where: { id: booking.slotId },
            data: { status: "Available" },
         });

         return booking;
      });
   }),

   endBooking: protectedProcedure
   .input(z.object({ bookingId: z.string() }))
   .mutation(async ({ input }) => {
      return prisma.$transaction(async (tx) => {
         const booking = await tx.booking.update({
            where: { id: input.bookingId },
            data: {
               status: "completed",
               sessionEndTime: new Date(),
            },
         });

         await tx.parkingSlot.update({
            where: { id: booking.slotId },
            data: { status: "Available" },
         });

         return booking;
      });
   }),

   chkAndUpdBooking: protectedProcedure
   .input(z.object({ bookingId: z.string() }))
   .mutation(async ({ input }) => {
      return prisma.$transaction(async (tx) => {
         const booking = await tx.booking.update({
            where: { id: input.bookingId },
            data: {
               status: "missed",
            },
      });

         await tx.parkingSlot.update({
            where: { id: booking.slotId },
            data: { status: "Available" },
         });

         return booking;
      });
   }),

   getUserBookings: protectedProcedure
   .query(async ({ ctx }) => {
      if (!ctx.session?.user?.id) {
         throw new Error("Unauthorized");
      }
      const userId = ctx.session.user.id;
      return ctx.prisma.booking.findMany({
         where: { userId },
         include: {
            slot: { select: { slot_name: true } },
            lot: { select: { name: true } },
         },
         orderBy: { createdAt: "desc" },
      });
   }),

   getAllLotsWithSlots: protectedProcedure
   .query(async () => {
      return prisma.parkingLot.findMany({
         include: {
            slots: true
            // {
            //    where: {
            //       status: "Available",
            //    },
            // },
         },
      });
   }),

   getAllBookings: protectedProcedure
   .query(async ({ ctx }) => {
      return ctx.prisma.booking.findMany({
         include: {
            slot: { select: { slot_name: true } },
            lot: { select: { name: true } },
            user: { select: { name: true, phone: true } },
         },
         orderBy: { createdAt: "desc" },
      });
   }),

   updateBooking: protectedProcedure
   .input(
      z.object({
         bookingId: z.string(),
         lotId: z.string(),
         slotId: z.string(),
         bookingTime: z.coerce.date(),
         bookingTimeEnd: z.coerce.date(),
      })
   )
   .mutation(async ({ input }) => {
      return prisma.$transaction(async (tx) => {
         // get old slot
         const existingBooking = await tx.booking.findUnique({
            where: { id: input.bookingId },
            select: { slotId: true },
         });

         if (!existingBooking) throw new Error("Booking not found");

         // free old slot
         await tx.parkingSlot.update({
            where: { id: existingBooking.slotId },
            data: { status: "Available" },
         });

         // reserve new slot
         await tx.parkingSlot.update({
            where: { id: input.slotId },
            data: { status: "Reserved" },
         });

         // update booking
         return tx.booking.update({
            where: { id: input.bookingId },
            data: {
               lotId: input.lotId,
               slotId: input.slotId,
               bookingTime: input.bookingTime,
               bookingTimeEnd: input.bookingTimeEnd,
            },
            include: {
               lot: true,
               slot: true,
               user: true,
            },
         });
      });
   }),

   addNewLot: protectedProcedure
   .input(
      z.object({
         Numslots: z.number().min(1),
         lotLoc: z.string().min(1),
         lotName: z.string().min(1),
      })
   )
   .mutation(async ({ input }) => {
      const { Numslots, lotLoc, lotName } = input;

      const newLot = await prisma.parkingLot.create({
         data: {
            name: lotName,
            location: lotLoc,
         },
      });

      const newLotId = newLot.id;

      const letters = "ABCDEFG";
      const results: string[] = [];
      const num = Numslots;
      let row = 0;
      let count = 0;

      for (let i = count; i < num; i += 3) {
         for (let j = 1; j <= 3 && count < num; j++) {
            results.push(`${letters[row]}${j}`);
            count++;
         }
         row++;
      }

      try {
         await prisma.parkingSlot.createMany({
            data: results.map((slotName) => ({
               lotId: newLotId,
               slot_name: slotName,
               status: "Available",
            })),
         });
      } catch {
        await prisma.parkingLot.delete({ where: { id: newLotId } });
        throw new Error("Error creating slots. Lot rolled back.");
      }

      return newLot;
    }),
});
