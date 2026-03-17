import { io as createIo, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = createIo(import.meta.env.VITE_API_BASE?.replace("/api", "") ?? "http://localhost:4000", {
      transports: ["websocket"],
    });
  }
  return socket;
}
