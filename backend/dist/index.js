"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const http_1 = __importDefault(require("http"));
const app_1 = require("./app");
const socket_1 = require("./utils/socket");
const port = process.env.PORT ? Number(process.env.PORT) : 4000;
const server = http_1.default.createServer(app_1.app);
(0, socket_1.initSocket)(server);
server.listen(port, () => {
    console.log(`🚀 Server running at http://localhost:${port}`);
});
//# sourceMappingURL=index.js.map