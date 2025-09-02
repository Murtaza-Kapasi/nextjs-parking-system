import { observable } from "@trpc/server/observable";
import { createTRPCRouter, publicProcedure } from "../trpc";
import {ee} from '@/server/api/ee'

export const notificationRouter = createTRPCRouter({
    onNotification: publicProcedure.subscription(() => {
        console.log("📡 Subscription resolver triggered");  
        return observable<{ type: string; message: string }>((emit) => {
            const handler = (data: { type: string; message: string }) => {
                console.log("📡 Emitting to client:", data);
                emit.next(data);
            };

            ee.on("notification", handler);

            return () => {
                console.log("📡 Subscription closed");
                ee.off("notification", handler);
            };
        });
    }),
});
