"use client";

import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@/server/api/root";

export const api = createTRPCReact<AppRouter>();

// "use client";

// import { createTRPCReact } from "@trpc/react-query";
// import { createWSClient, wsLink, httpBatchLink, splitLink } from "@trpc/client";
// import type { AppRouter } from "@/server/api/root";

// export const api = createTRPCReact<AppRouter>();

// // Create a WebSocket client
// const wsClient = createWSClient({
//   url: "ws://localhost:3001", // 👈 make sure this matches your ws server
//   retryDelayMs: () => 5000,
// });

// // Create TRPC client with splitLink for queries/mutations vs subscriptions
// export const trpcClient = api.createClient({
//   links: [
//     splitLink({
//       condition(op) {
//         // If it's a subscription → use wsLink
//         return op.type === "subscription";
//       },
//       true: wsLink({ client: wsClient }),
//       false: httpBatchLink({
//         url: "http://localhost:3000/api/trpc", // 👈 your Next.js API route
//       }),
//     }),
//   ],
// });
