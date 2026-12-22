import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import db from "./database.js";

const app = express();
app.use(express.json());
app.use(express.static("public"));

const users = new Map();

const availableRooms = ["general", "developers"];

const httpServer = createServer(app);
const io = new Server(httpServer);

const insertMessages = db.prepare(
  `INSERT INTO messages (room, username, text)
VALUES (?, ?, ?)`,
);

const getRoomMessages = db.prepare(`
    SELECT * FROM messages 
    WHERE room = ?
    ORDER BY id ASC
  `);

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

  let currentRoom = null;

  socket.emit("available-rooms", availableRooms);

  function joinRoom(room) {
    // validate the requested room
    if (typeof room !== "string" || !availableRooms.includes(room)) {
      socket.emit("room-error", "Invalid room selected");
      return;
    }

    // Avoid unnecessary switching
    if (currentRoom === room) {
      return;
    }

    // Leave the previous room
    if (currentRoom) {
      socket.leave(currentRoom);
    }

    // Join the new room
    socket.join(room);
    currentRoom = room;
    console.log("Room switch successful:", {
      username,
      currentRoom,
      socketRooms: [...socket.rooms],
    });

    console.log(`${username} joined room: ${room}`);

    const messages = getRoomMessages.all(room);

    socket.emit("room-history", {
      room,
      messages,
    });
  }

  socket.on("join-room", joinRoom);
  joinRoom("general");

  io.emit("join-time", `${username} joined the chat`);

  socket.on("send-message", (payload) => {
    if (!payload || typeof payload !== "object") {
      return;
    }

    const { text } = payload;

    if (typeof text !== "string" || !text.trim()) {
      return;
    }

    const messageText = text.trim();

    if (!currentRoom) {
      return;
    }

    const result = insertMessages.run(currentRoom, username, messageText);

    const message = db
      .prepare(`SELECT * FROM messages WHERE id = ?`)
      .get(result.lastInsertRowid);

    console.log("Message saved:", message);
    console.log("Broadcasting to room:", currentRoom);

    io.to(currentRoom).emit("receive-message", message);
  });

  socket.on("disconnect", () => {
    users.delete(username);

    console.log("User disconnected:", username);

    io.emit("left-time", `${username} left the chat`);
  });
});

app.get("/api/messages", (req, res) => {
  const messages = db.prepare(`SELECT * FROM messages ORDER BY id ASC`).all();
  res.json(messages);
});

httpServer.listen(3000, () => {
  console.log("Server listening on port 3000");
});
