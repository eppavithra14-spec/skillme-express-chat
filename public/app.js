const socket = io();

// Get HTML elements
const messagesDiv = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");
const textInput = document.getElementById("text");
const roomSelect = document.getElementById("roomSelect");
const currentRoom = document.getElementById("currentRoom");
const errorMessage = document.getElementById("errorMessage");

// Ask for nickname
const enteredName = prompt("Enter your nickname:");

const nickname =
    enteredName && enteredName.trim()
        ? enteredName.trim().slice(0, 30)
        : "Guest";

let activeRoom = "";

// Register nickname
socket.emit("join", nickname);

// Join or switch rooms
function joinRoom(room) {
    activeRoom = room;
    currentRoom.textContent = `Current Room: ${room}`;

    messagesDiv.innerHTML = "";
    errorMessage.textContent = "";

    socket.emit("join room", room);
}

// Join default room
joinRoom(roomSelect.value);

// Handle room switching
roomSelect.addEventListener("change", () => {
    joinRoom(roomSelect.value);
});

// Display a chat message
function displayMessage(message) {
    const messageElement = document.createElement("div");

    const isOwnMessage = message.name === nickname;

    messageElement.className = isOwnMessage
        ? "message own-message"
        : "message other-message";

    const nameElement = document.createElement("strong");
    nameElement.textContent = message.name;

    const textElement = document.createElement("p");
    textElement.textContent = message.text;

    const timeElement = document.createElement("small");
    timeElement.textContent = new Date(
        message.created_at
    ).toLocaleTimeString();

    messageElement.append(
        nameElement,
        textElement,
        timeElement
    );

    messagesDiv.appendChild(messageElement);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Receive previous messages
socket.on("history", (messages) => {
    messagesDiv.innerHTML = "";
    messages.forEach(displayMessage);
});

// Receive new messages
socket.on("chat message", (message) => {
    if (message.room === activeRoom) {
        displayMessage(message);
    }
});

// Receive system notifications
socket.on("system message", (notice) => {
    const noticeElement = document.createElement("p");

    noticeElement.className = "system-message";
    noticeElement.textContent = notice;

    messagesDiv.appendChild(noticeElement);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
});

// Receive validation errors from server
socket.on("error message", (error) => {
    errorMessage.textContent = error;

    setTimeout(() => {
        errorMessage.textContent = "";
    }, 4000);
});

// Send messages - server performs validation
messageForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const message = textInput.value;

    socket.emit("chat message", message);

    textInput.value = "";
    textInput.focus();
});