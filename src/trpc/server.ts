import { initTRPC } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function createContext() {
  const session = await getServerSession(); // Pull user info if using NextAuth
  return { prisma, session };
}

const t = initTRPC.context<typeof createContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      zodError:
        error.cause instanceof ZodError ? error.cause.flatten() : null,
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session) {
    throw new Error("Unauthorized");
  }
  return next({ ctx });
});
