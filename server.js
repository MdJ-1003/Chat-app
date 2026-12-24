import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import db from "./database.js";

const app = express();
app.use(express.json());
app.use(express.static("public"));

const users = new Map();

const availableRooms = ["general", "study", "random"];

const httpServer = createServer(app);
const io = new Server(httpServer);

const insertMessages = db.prepare(
  `INSERT INTO messages (room, username, text)
VALUES (?, ?, ?)`,
);

const getRoomMessages = db.prepare(`
    SELECT * FROM messages 
    WHERE room = ?
    ORDER BY id DESC
    LIMIT 50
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

    const previousRoom = currentRoom;

    // Leave the previous room
    if (previousRoom) {
      socket
        .to(previousRoom)
        .emit("room-notice", `${username} left the ${currentRoom} room`);
      socket.leave(previousRoom);
    }

    // Join the new room
    socket.join(room);
    currentRoom = room;

    console.log(`${username} switched from ${previousRoom} to ${currentRoom}`);
    try {
      const messages = getRoomMessages.all(room).reverse();

      socket.emit("room-history", {
        room,
        messages,
      });

      socket
        .to(room)
        .emit("room-notice", `${username} joined the ${room} room`);

      socket.emit("room-notice", `You joined the ${room} room`);
    } catch (error) {
      console.error("Error retrieving room messages:", error);
      socket.emit("room-error", "Unable to load room messages");
    }
  }

  socket.on("join-room", joinRoom);
  joinRoom("general");

  socket.on("send-message", (payload) => {
    if (!payload || typeof payload !== "object") {
      return;
    }

    const { text } = payload;

    if (typeof text !== "string" || !text.trim() || text.length > 500) {
      return;
    }

    const messageText = text.trim();
    if (!messageText || messageText.length > 500) {
      return;
    }

    if (!currentRoom) {
      return;
    }

    try {
      const result = insertMessages.run(currentRoom, username, messageText);

      const message = db
        .prepare(`SELECT * FROM messages WHERE id = ?`)
        .get(result.lastInsertRowid);

      console.log("Message saved:", message);
      console.log("Broadcasting to room:", currentRoom);

      io.to(currentRoom).emit("receive-message", message);
    } catch (error) {
      console.error("Error saving message:", error);

      socket.emit("message-error", "Unable to save your message.");
    }
  });

  socket.on("disconnect", () => {
    users.delete(username);

    console.log("User disconnected:", username);

    if (currentRoom) {
      io.to(currentRoom).emit(
        "room-notice",
        `${username} left the ${currentRoom} room`,
      );
    }
  });
});

httpServer.listen(3000, () => {
  console.log("Server listening on port 3000");
});
