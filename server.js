import express from "express";

const app = express();
const messages = [{ name: "Jasim",
        text: "Test message",
        timestamp: new Date().toLocaleTimeString() }];

app.use(express.json());
app.use(express.static("public"));

app.get("/api/messages", (req, res) => {
  res.json(messages);
});

app.post("/api/messages", (req, res) => {
  const { name, text } = req.body;

  if (
    typeof name !== "string" ||
    typeof text !== "string" ||
    !name.trim() ||
    !text.trim()
  ) {
    return res.status(400).json({
      error: "Valid name and text are required",
    });
  }

  const message = {
    name: name.trim(),
    text: text.trim(),
    timestamp: new Date().toLocaleTimeString(),
  };
  messages.push(message);
  res.status(201).json(message);
});

app.listen(3000, () => {
  console.log(`Server listening on port 3000`);
});
