import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import cookieParser from "cookie-parser";
import { Server } from "socket.io";

import db from "./config/db.js";
import bookRouter from "./router/bookRouter.js";
// import adminRouter from "./router/authRouter.js";
import authRouter from "./router/authRouter.js";
import adminRouter from "./router/adminRouter.js";
import librarianRouter from "./router/librarianRouter.js";

const app = express();
const PORT = process.env.PORT || 3000;

/* =======================
   DATABASE
======================= */
db();

/* =======================
   MIDDLEWARES
======================= */
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());

/* =======================
   HTTP + SOCKET SERVER
======================= */
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// 🔥 Make io available in controllers
app.set("io", io);

/* =======================
   SOCKET EVENTS
======================= */
io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("🔴 Socket disconnected:", socket.id);
  });
});

/* =======================
   ROUTES
======================= */
app.use("/api/books", bookRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/librarian", librarianRouter);

/* =======================
   START SERVER
======================= */
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
