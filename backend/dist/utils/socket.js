"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSocket = initSocket;
exports.getIo = getIo;
const socket_io_1 = require("socket.io");
let io = null;
function initSocket(server) {
    if (io)
        return io;
    io = new socket_io_1.Server(server, {
        cors: {
            origin: true,
            methods: ["GET", "POST"],
        },
    });
    io.on("connection", (socket) => {
        socket.on("join_table", (tableId) => {
            socket.join(`table:${tableId}`);
        });
        socket.on("leave_table", (tableId) => {
            socket.leave(`table:${tableId}`);
        });
        socket.on("disconnect", () => {
            // nothing for now
        });
    });
    return io;
}
function getIo() {
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    return io;
}
//# sourceMappingURL=socket.js.map