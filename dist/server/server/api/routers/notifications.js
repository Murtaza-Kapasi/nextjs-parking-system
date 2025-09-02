"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRouter = void 0;
const observable_1 = require("@trpc/server/observable");
const trpc_1 = require("../trpc");
exports.notificationRouter = (0, trpc_1.createTRPCRouter)({
    onNotification: trpc_1.publicProcedure.subscription(() => {
        return (0, observable_1.observable)((emit) => {
            const handler = (data) => {
                emit.next(data);
            };
            trpc_1.ee.on("notification", handler);
            return () => {
                trpc_1.ee.off("notification", handler);
            };
        });
    }),
});
