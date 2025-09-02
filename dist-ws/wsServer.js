"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = require("ws");
const ws_2 = require("@trpc/server/adapters/ws");
const root_1 = require("./root");
const trpc_1 = require("./trpc");
const wss = new ws_1.WebSocketServer({ port: 3001 });
(0, ws_2.applyWSSHandler)({
    wss,
    router: root_1.appRouter,
    createContext: trpc_1.createTRPCContext,
});
console.log("✅ WebSocket server running on ws://localhost:3001");
wss.on("connection", () => {
    console.log("✅ WS client connected");
});
