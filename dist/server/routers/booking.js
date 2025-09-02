"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingsRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("@/server/api/trpc");
const prisma_1 = require("@/lib/prisma");
exports.bookingsRouter = (0, trpc_1.createTRPCRouter)({
    createBooking: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        lotId: zod_1.z.string(),
        slotId: zod_1.z.string(),
        userId: zod_1.z.string(),
        bookingTime: zod_1.z.coerce.date(),
        bookingTimeEnd: zod_1.z.coerce.date(),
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
            trpc_1.ee.emit("notification", {
                type: "BOOKING_CREATED",
                message: `New booking: ${booking.slot.slot_name} in ${booking.lot.name} by ${booking.user.email}`,
            });
            return booking;
        }
        catch (error) {
            console.error("CreateBooking Error:", error); // 👈 will show exact reason
            throw error;
        }
    }),
    startBooking: trpc_1.protectedProcedure
        .input(zod_1.z.object({ bookingId: zod_1.z.string() }))
        .mutation(async ({ input }) => {
        return prisma_1.prisma.$transaction(async (tx) => {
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
    cancelBooking: trpc_1.protectedProcedure
        .input(zod_1.z.object({ bookingId: zod_1.z.string() }))
        .mutation(async ({ input }) => {
        return prisma_1.prisma.$transaction(async (tx) => {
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
    endBooking: trpc_1.protectedProcedure
        .input(zod_1.z.object({ bookingId: zod_1.z.string() }))
        .mutation(async ({ input }) => {
        return prisma_1.prisma.$transaction(async (tx) => {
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
    chkAndUpdBooking: trpc_1.protectedProcedure
        .input(zod_1.z.object({ bookingId: zod_1.z.string() }))
        .mutation(async ({ input }) => {
        return prisma_1.prisma.$transaction(async (tx) => {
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
    getUserBookings: trpc_1.protectedProcedure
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
    getAllLotsWithSlots: trpc_1.protectedProcedure
        .query(async () => {
        return prisma_1.prisma.parkingLot.findMany({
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
    getAllBookings: trpc_1.protectedProcedure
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
    updateBooking: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        bookingId: zod_1.z.string(),
        lotId: zod_1.z.string(),
        slotId: zod_1.z.string(),
        bookingTime: zod_1.z.coerce.date(),
        bookingTimeEnd: zod_1.z.coerce.date(),
    }))
        .mutation(async ({ input }) => {
        return prisma_1.prisma.$transaction(async (tx) => {
            // get old slot
            const existingBooking = await tx.booking.findUnique({
                where: { id: input.bookingId },
                select: { slotId: true },
            });
            if (!existingBooking)
                throw new Error("Booking not found");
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
    addNewLot: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        Numslots: zod_1.z.number().min(1),
        lotLoc: zod_1.z.string().min(1),
        lotName: zod_1.z.string().min(1),
    }))
        .mutation(async ({ input }) => {
        const { Numslots, lotLoc, lotName } = input;
        const newLot = await prisma_1.prisma.parkingLot.create({
            data: {
                name: lotName,
                location: lotLoc,
            },
        });
        const newLotId = newLot.id;
        const letters = "ABCDEFG";
        const results = [];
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
            await prisma_1.prisma.parkingSlot.createMany({
                data: results.map((slotName) => ({
                    lotId: newLotId,
                    slot_name: slotName,
                    status: "Available",
                })),
            });
        }
        catch {
            await prisma_1.prisma.parkingLot.delete({ where: { id: newLotId } });
            throw new Error("Error creating slots. Lot rolled back.");
        }
        return newLot;
    }),
});
