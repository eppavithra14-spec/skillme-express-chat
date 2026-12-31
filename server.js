
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server);

// Store messages in memory
let messages = [];

// Existing GET API
app.get("/api/messages", (req, res) => {
    res.json(messages);
});

// Socket.IO connection
io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // User joins the chat
    socket.on("join", (name) => {
        if (typeof name !== "string" || !name.trim()) return;

        socket.data.name = name.trim();

        // Send previous messages only to the new user
        socket.emit("history", messages);

        // Notify other users
        socket.broadcast.emit(
            "system message",
            `${socket.data.name} joined the chat`
        );
    });

    // Receive and broadcast chat messages
    socket.on("chat message", (text) => {
        if (typeof text !== "string" || !text.trim()) return;

        const newMessage = {
            id: Date.now(),
            name: socket.data.name || "Guest",
            text: text.trim(),
            time: new Date().toISOString()
        };

        messages.push(newMessage);

        // Send to everyone, including the sender
        io.emit("chat message", newMessage);
    });

    // Handle user disconnect
    socket.on("disconnect", () => {
        console.log("A user disconnected:", socket.id);

        if (socket.data.name) {
            socket.broadcast.emit(
                "system message",
                `${socket.data.name} left the chat`
            );
        }
    });
});

// Start HTTP server
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
