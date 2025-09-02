import { initTRPC } from '@trpc/server';
import { ZodError } from 'zod';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

type CreateContextOptions = {
  type: "http";
  req: Request;
} | {
  type: "ws";
};

export const createTRPCContext = async (opts: CreateContextOptions) => {
  if (opts.type === "http") {
    const session = await getServerSession(authOptions); // ✅ only in HTTP
    return { session, prisma };
  }

  // WebSocket: no session, no headers
  return { session: null, prisma };
};

const t = initTRPC.context<typeof createTRPCContext>().create({
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError: error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new Error('Unauthorized');
  }
  return next({ ctx });
});

// import { initTRPC } from '@trpc/server';
// import { ZodError } from 'zod';
// import { prisma } from '@/lib/prisma';
// import { getServerSession } from 'next-auth';
// import { authOptions } from '@/app/api/auth/[...nextauth]/route';
// import EventEmitter from "events";

// export const ee = new EventEmitter();

// export const createTRPCContext = async () => {
//   const session = await getServerSession(authOptions);
//   return {
//     session,
//     prisma,
//     ee
//   };
// };

// const t = initTRPC.context<typeof createTRPCContext>().create({
//   errorFormatter({ shape, error }) {
//     return {
//       ...shape,
//       data: {
//         ...shape.data,
//         zodError: error.cause instanceof ZodError ? error.cause.flatten() : null,
//       },
//     };
//   },
// });

// export const createTRPCRouter = t.router;
// export const publicProcedure = t.procedure;
// export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
//   if (!ctx.session || !ctx.session.user) {
//     throw new Error('Unauthorized');
//   }
//   return next({ ctx });
// });