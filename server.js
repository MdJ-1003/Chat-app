import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import db from "./database.js";

const app = express();
const users = new Map();

const httpServer = createServer(app);
const io = new Server(httpServer);

const insertMessages = db.prepare(
  `INSERT INTO messages (room, username, text)
VALUES (?, ?, ?)`,
);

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
    if (!payload || typeof payload !== "object") {
      return;
    }

    const { text } = payload;
    const messageText = text.trim();

    if (typeof messageText !== "string") {
      return;
    }

    const result = insertMessages.run("general", username, messageText);

    const message = db
      .prepare(`SELECT * FROM messages WHERE id = ?`)
      .get(result.lastInsertRowid);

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
  const messages = db.prepare(`SELECT * FROM messages ORDER BY id ASC`).all();
  res.json(messages);
});

httpServer.listen(3000, () => {
  console.log("Server listening on port 3000");
});
