import http from "http";
import { Server } from "socket.io";

let io: Server | null = null;

export function initSocket(server: http.Server) {
  if (io) return io;

  io = new Server(server, {
    cors: {
      origin: true,
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    socket.on("join_table", (tableId: number) => {
      socket.join(`table:${tableId}`);
    });

    socket.on("leave_table", (tableId: number) => {
      socket.leave(`table:${tableId}`);
    });

    socket.on("disconnect", () => {
      // nothing for now
    });
  });

  return io;
}

export function getIo() {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
}
