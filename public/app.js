let socket;
let username;

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("messageForm");
  const nameInput = document.getElementById("name");

  username = nameInput.value.trim();

  if (!username) {
    username = prompt("Enter your username:")?.trim();
  }

  if (!username) {
    alert("Username is required to join the chat.");
    return;
  }

  nameInput.value = username;

  socket = io({
    auth: {
      username,
    },
  });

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
    displayMessage(message);
  });

  socket.on("join-time", (message) => {
    displayNotice(message);
  });

  socket.on("left-time", (message) => {
    displayNotice(message);
  });

  form.addEventListener("submit", handleSubmit);

  await loadMessages();
});

async function loadMessages() {
  try {
    const response = await fetch("/api/messages");

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const messages = await response.json();

    messages.forEach((message) => {
      displayMessage(message);
    });
  } catch (error) {
    console.error("Error loading messages:", error);
  }
}

function handleSubmit(event) {
  event.preventDefault();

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

  const name = document.createElement("div");
  const text = document.createElement("div");
  const timestamp = document.createElement("div");

  name.textContent = message.name;
  text.textContent = message.text;
  timestamp.textContent = message.timestamp;

  newMessage.append(name, text, timestamp);
  messageElement.append(newMessage);
}

function displayNotice(message) {
  const messageElement = document.getElementById("messages");
  const notice = document.createElement("div");

  notice.textContent = message;
  messageElement.append(notice);
}
