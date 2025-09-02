"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.protectedProcedure = exports.publicProcedure = exports.createTRPCRouter = exports.createTRPCContext = exports.ee = void 0;
const server_1 = require("@trpc/server");
const zod_1 = require("zod");
const prisma_1 = require("@/lib/prisma");
const next_auth_1 = require("next-auth");
const route_1 = require("@/app/api/auth/[...nextauth]/route");
const events_1 = __importDefault(require("events"));
exports.ee = new events_1.default();
const createTRPCContext = async () => {
    const session = await (0, next_auth_1.getServerSession)(route_1.authOptions);
    return {
        session,
        prisma: prisma_1.prisma,
        ee: exports.ee
    };
};
exports.createTRPCContext = createTRPCContext;
const t = server_1.initTRPC.context().create({
    errorFormatter({ shape, error }) {
        return {
            ...shape,
            data: {
                ...shape.data,
                zodError: error.cause instanceof zod_1.ZodError ? error.cause.flatten() : null,
            },
        };
    },
});
exports.createTRPCRouter = t.router;
exports.publicProcedure = t.procedure;
exports.protectedProcedure = t.procedure.use(({ ctx, next }) => {
    if (!ctx.session || !ctx.session.user) {
        throw new Error('Unauthorized');
    }
    return next({ ctx });
});
