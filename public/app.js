let socket;
let username;

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("messageForm");
  const nameInput = document.getElementById("name");
  const joinButton = document.getElementById("joinChat");

  joinButton.addEventListener("click", () => {
    username = nameInput.value.trim();

    if (!username) {
      alert("Username is required to join the chat.");
      return;
    }

    if (socket) {
      if (socket.connected) {
        return;
      }

      socket.auth = { username };
      socket.connect();
      return;
    }
    socket = io({
      autoConnect: false,
      auth: {
        username,
      },
    });

    registerSocketListener();

    socket.connect();
  });

  form.addEventListener("submit", handleSubmit);
});

function registerSocketListener() {
  socket.on("connect", () => {
    console.log("Connected:", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("Connection error:", error.message);
  });

  socket.on("username-error", (message) => {
    alert(message);
  });

  socket.on("receive-message", (message) => {
    console.log("Message received:", message);
    displayMessage(message);
  });

  socket.on("disconnect", (reason) => {
    console.log("Disconnected:", reason);
  });

  socket.on("available-rooms", (rooms) => {
    displayRooms(rooms);
  });

  socket.on("join-time", (message) => {
    displayNotice(message);
  });

  socket.on("left-time", (message) => {
    displayNotice(message);
  });

  socket.on("room-history", ({ room, messages }) => {
    const messageElement = document.getElementById("messages");

    messageElement.innerHTML = "";

    document.getElementById("currentRoom").textContent = room;

    messages.forEach((message) => {
      displayMessage(message);
    });
  });

  socket.on("room-error", (message) => {
    alert(message);
  });
}

function handleSubmit(event) {
  event.preventDefault();

  if (!socket?.connected) {
    alert("Please join the chat first.");
    return;
  }

  const textInput = document.getElementById("text");

  const message = {
    text: textInput.value.trim(),
  };

  if (!message.text) {
    return;
  }

  socket.emit("send-message", message);

  event.target.reset();

  document.getElementById("name").value = username;
}

function displayMessage(message) {
  const messageElement = document.getElementById("messages");
  const newMessage = document.createElement("div");

  const name = document.createElement("strong");
  const text = document.createElement("span");
  const timestamp = document.createElement("small");

  name.textContent = message.username;
  text.textContent = `: ${message.text}`;
  timestamp.textContent = message.created_at;

  const messageContent = document.createElement("div");
  messageContent.append(name, text);

  newMessage.append(messageContent, timestamp);
  messageElement.append(newMessage);
}

function displayNotice(message) {
  const messageElement = document.getElementById("messages");
  const notice = document.createElement("div");

  notice.textContent = message;
  messageElement.append(notice);
}

function displayRooms(rooms) {
  const roomList = document.getElementById("roomList");

  roomList.innerHTML = "";

  rooms.forEach((room) => {
    const roomButton = document.createElement("button");

    roomButton.textContent = room;
    roomButton.type = "button";

    roomButton.addEventListener("click", () => {
      socket.emit("join-room", room);
    });

    roomList.append(roomButton);
  });
}
