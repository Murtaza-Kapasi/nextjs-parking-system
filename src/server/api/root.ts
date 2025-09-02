import { createTRPCRouter } from "@/server/api/trpc";
import { bookingsRouter } from "@/server/api/routers/booking";
import { notificationRouter } from "./routers/notifications";

export const appRouter = createTRPCRouter({
  bookings: bookingsRouter,
  notifications: notificationRouter,
});

export type AppRouter = typeof appRouter;
