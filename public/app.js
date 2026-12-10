document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("messageForm");
  form.addEventListener("submit", handleSubmit);

  await loadMessages();
});

async function loadMessages() {
  try {
    const response = await fetch("/api/messages");
    const messages = await response.json();

    messages.forEach((m) => {
      displayMessage(m);
    });
  } catch (error) {
    console.error(error);
  }
}

async function handleSubmit(event) {
  event.preventDefault();
  const nameInput = document.getElementById("name");
  const textInput = document.getElementById("text");

  const name = nameInput.value;
  const text = textInput.value;

  const message = {
    name: name.trim(),
    text: text.trim(),
  };

  try {
    const response = await fetch("/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    displayMessage(data);
    console.log(data);

    event.target.reset();
  } catch (error) {
    console.error("Error:", error);
  }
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

  newMessage.append(name);
  newMessage.append(text);
  newMessage.append(timestamp);

  messageElement.append(newMessage);
}
