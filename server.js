
const express = require("express");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static("public"));

// Store messages in memory
let messages = [];

// GET API - Retrieve all messages
app.get("/api/messages", (req, res) => {
    res.json(messages);
});

// POST API - Add a new message
app.post("/api/messages", (req, res) => {
    const { name, text } = req.body;

    if (
        typeof name !== "string" ||
        typeof text !== "string" ||
        !name.trim() ||
        !text.trim()
    ) {
        return res.status(400).json({
            error: "Name and message cannot be empty"
        });
    }

    const newMessage = {
        id: Date.now(),
        name: name.trim(),
        text: text.trim(),
        time: new Date().toISOString()
    };

    messages.push(newMessage);

    res.status(201).json({
        message: "Message sent successfully",
        data: newMessage
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
