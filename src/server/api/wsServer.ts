import { WebSocketServer } from "ws";
import { applyWSSHandler } from "@trpc/server/adapters/ws";
import { appRouter } from "./root";
import { createTRPCContext } from "./trpc";

const wss = new WebSocketServer({ port: 3001 });

applyWSSHandler({
  wss,
  router: appRouter,
  createContext: () => createTRPCContext({ type: "ws" }), // ✅ no headers/session
});

wss.on("connection", (ws) => {
  console.log(`➕ New connection (${wss.clients.size})`);
  ws.once("close", () => {
    console.log(`➖ Connection closed (${wss.clients.size})`);
  });
});

console.log("✅ WebSocket server running on ws://localhost:3001");

// import { WebSocketServer } from "ws";
// import { applyWSSHandler } from "@trpc/server/adapters/ws";
// import { appRouter } from "./root";
// import { createTRPCContext } from "./trpc";

// const wss = new WebSocketServer({ port: 3001 });

// applyWSSHandler({
//   wss,
//   router: appRouter,
//   createContext: createTRPCContext,
// });

// wss.on("connection", (ws) => {
//   console.log(`➕ New connection (${wss.clients.size})`);
//   ws.once("close", () => {
//     console.log(`➖ Connection closed (${wss.clients.size})`);
//   });
// });

// console.log("✅ WebSocket server running on ws://localhost:3001");