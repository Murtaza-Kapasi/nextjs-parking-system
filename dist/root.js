"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appRouter = void 0;
const trpc_1 = require("@/server/api/trpc");
const booking_1 = require("@/server/api/routers/booking");
const notifications_1 = require("./routers/notifications");
exports.appRouter = (0, trpc_1.createTRPCRouter)({
    bookings: booking_1.bookingsRouter,
    notifications: notifications_1.notificationRouter,
});
