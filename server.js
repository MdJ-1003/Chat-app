import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import db from "./database.js";

const app = express();
const messages = [];
const users = new Map();

const httpServer = createServer(app);
const io = new Server(httpServer);

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  const username = socket.handshake.auth.username?.trim();

  if (!username) {
    socket.disconnect(true);
    return;
  }

  if (users.has(username)) {
    socket.emit("username-error", "Username is already taken");
    socket.disconnect(true);
    return;
  }

  users.set(username, socket.id);

  io.emit("join-time", `${username} joined the chat`);

  socket.on("send-message", (payload) => {
    const { text } = payload;

    if (typeof text !== "string" || !text.trim()) {
      return;
    }

    const message = {
      name: username,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    messages.push(message);

    io.emit("receive-message", message);
  });

  socket.on("disconnect", () => {
    users.delete(username);

    console.log("User disconnected:", username);

    io.emit("left-time", `${username} left the chat`);
  });
});

app.use(express.json());
app.use(express.static("public"));

app.get("/api/messages", (req, res) => {
  res.json(messages);
});

httpServer.listen(3000, () => {
  console.log("Server listening on port 3000");
});
