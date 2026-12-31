
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const db = require("./database");

const app = express();
const PORT = 3000;

const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static("public"));

// Allowed chat rooms
const ALLOWED_ROOMS = ["General", "Study", "Random"];

// Prepare SQL statements using placeholders
const insertMessage = db.prepare(`
    INSERT INTO messages (room, name, text, created_at)
    VALUES (?, ?, ?, ?)
`);

const getRoomHistory = db.prepare(`
    SELECT id, room, name, text, created_at
    FROM messages
    WHERE room = ?
    ORDER BY id DESC
    LIMIT 50
`);

console.log("Chat server is ready!");

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Register nickname
    socket.on("join", (name) => {
        try {
            if (
                typeof name !== "string" ||
                !name.trim() ||
                name.trim().length > 30
            ) {
                socket.emit("error message", "Invalid nickname. Use 1-30 characters.");
                return;
            }

            socket.data.name = name.trim();
            console.log(`${socket.data.name} connected`);
        } catch (error) {
            console.error("Join error:", error);
            socket.emit("error message", "Unable to join.");
        }
    });

    // Join or switch chat room
    socket.on("join room", (room) => {
        try {
            if (!ALLOWED_ROOMS.includes(room)) {
                socket.emit("error message", "Invalid room selected.");
                return;
            }

            // Leave previous room
            if (socket.data.room) {
                const previousRoom = socket.data.room;
                socket.leave(previousRoom);

                socket.to(previousRoom).emit(
                    "system message",
                    `${socket.data.name} left ${previousRoom}`
                );
            }

            // Join selected room
            socket.join(room);
            socket.data.room = room;

            // Load latest 50 messages from SQLite
            const history = getRoomHistory.all(room).reverse();

            // Send history only to this user
            socket.emit("history", history);

            // Notify users in the selected room
            socket.to(room).emit(
                "system message",
                `${socket.data.name || "Guest"} joined ${room}`
            );

            console.log(`${socket.data.name || "Guest"} joined ${room}`);
        } catch (error) {
            console.error("Room error:", error);
            socket.emit("error message", "Unable to join this room.");
        }
    });

    // Receive chat messages
    socket.on("chat message", (text) => {
        try {
            const room = socket.data.room;
            const name = socket.data.name;

            // Validate room
            if (!ALLOWED_ROOMS.includes(room)) {
                socket.emit("error message", "Please join a valid room first.");
                return;
            }

            // Validate nickname
            if (!name) {
                socket.emit("error message", "Please enter a nickname first.");
                return;
            }

            // Validate message text
            if (
                typeof text !== "string" ||
                !text.trim() ||
                text.length > 500
            ) {
                socket.emit(
                    "error message",
                    "Message must contain 1-500 characters."
                );
                return;
            }

            const cleanText = text.trim();
            const createdAt = new Date().toISOString();

            // Save message to SQLite
            const result = insertMessage.run(
                room,
                name,
                cleanText,
                createdAt
            );

            const newMessage = {
                id: Number(result.lastInsertRowid),
                room,
                name,
                text: cleanText,
                created_at: createdAt
            };

            // Broadcast only to users in this room
            io.to(room).emit("chat message", newMessage);

        } catch (error) {
            console.error("Message error:", error);
            socket.emit("error message", "Unable to save your message. Please try again.");
        }
    });

    // Handle disconnect
    socket.on("disconnect", () => {
        try {
            const name = socket.data.name;
            const room = socket.data.room;

            if (name && room) {
                socket.to(room).emit(
                    "system message",
                    `${name} left ${room}`
                );
            }

            console.log("User disconnected:", socket.id);
        } catch (error) {
            console.error("Disconnect error:", error);
        }
    });
});

// Handle unexpected server errors
server.on("error", (error) => {
    console.error("Server error:", error);
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
