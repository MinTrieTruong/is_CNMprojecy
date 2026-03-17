import "dotenv/config";
import http from "http";
import { app } from "./app";
import { initSocket } from "./utils/socket";

const port = process.env.PORT ? Number(process.env.PORT) : 4000;

const server = http.createServer(app);
initSocket(server);

server.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
