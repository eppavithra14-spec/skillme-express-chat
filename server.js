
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

const ALLOWED_ROOMS = ["General", "Study", "Random"];

const onlineUsers = new Map();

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

function updateRoomUsers(room) {
    if (!room) return;

    const users = [];

    for (const [socketId, user] of onlineUsers) {
        if (user.room === room) {
            users.push({
                id: socketId,
                name: user.name
            });
        }
    }

    io.to(room).emit("room users", users);
}

console.log("Chat server is ready!");

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join", (name) => {
        try {
            if (
                typeof name !== "string" ||
                !name.trim() ||
                name.trim().length > 30
            ) {
                socket.emit(
                    "error message",
                    "Invalid nickname. Use 1-30 characters."
                );
                return;
            }

            socket.data.name = name.trim();

        } catch (error) {
            console.error("Join error:", error);
            socket.emit("error message", "Unable to join.");
        }
    });

    socket.on("join room", (room) => {
        try {
            if (!ALLOWED_ROOMS.includes(room)) {
                socket.emit("error message", "Invalid room selected.");
                return;
            }

            if (!socket.data.name) {
                socket.emit("error message", "Please enter a nickname first.");
                return;
            }

            const previousRoom = socket.data.room;

            if (previousRoom) {
                socket.leave(previousRoom);

                socket.to(previousRoom).emit(
                    "system message",
                    `${socket.data.name} left ${previousRoom}`
                );

                // Remove old entry before refreshing old room
                onlineUsers.delete(socket.id);

                updateRoomUsers(previousRoom);
            }

            socket.join(room);
            socket.data.room = room;

            onlineUsers.set(socket.id, {
                name: socket.data.name,
                room: room
            });

            const history = getRoomHistory.all(room).reverse();
            socket.emit("history", history);

            socket.to(room).emit(
                "system message",
                `${socket.data.name} joined ${room}`
            );

            updateRoomUsers(room);

            console.log(`${socket.data.name} joined ${room}`);

        } catch (error) {
            console.error("Room error:", error);
            socket.emit("error message", "Unable to join this room.");
        }
    });

    socket.on("chat message", (text) => {
        try {
            const room = socket.data.room;
            const name = socket.data.name;

            if (!ALLOWED_ROOMS.includes(room) || !name) {
                socket.emit("error message", "Please join a valid room first.");
                return;
            }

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

            io.to(room).emit("chat message", newMessage);

        } catch (error) {
            console.error("Message error:", error);
            socket.emit(
                "error message",
                "Unable to save your message. Please try again."
            );
        }
    });

    socket.on("typing", () => {
        try {
            const room = socket.data.room;
            const name = socket.data.name;

            if (!ALLOWED_ROOMS.includes(room) || !name) return;

            socket.to(room).emit("typing", { name });

        } catch (error) {
            console.error("Typing error:", error);
        }
    });

    socket.on("stop typing", () => {
        try {
            const room = socket.data.room;
            const name = socket.data.name;

            if (!ALLOWED_ROOMS.includes(room) || !name) return;

            socket.to(room).emit("stop typing", { name });

        } catch (error) {
            console.error("Stop typing error:", error);
        }
    });

    socket.on("disconnect", () => {
        try {
            const user = onlineUsers.get(socket.id);

            if (user) {
                const { name, room } = user;

                socket.to(room).emit(
                    "system message",
                    `${name} left ${room}`
                );

                socket.to(room).emit("stop typing", { name });

                onlineUsers.delete(socket.id);

                updateRoomUsers(room);
            }

            console.log("User disconnected:", socket.id);

        } catch (error) {
            console.error("Disconnect error:", error);
        }
    });
});

server.on("error", (error) => {
    console.error("Server error:", error);
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
