
const socket = io();

// HTML elements
const messagesDiv = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");
const textInput = document.getElementById("text");
const roomSelect = document.getElementById("roomSelect");
const currentRoom = document.getElementById("currentRoom");
const errorMessage = document.getElementById("errorMessage");
const onlineUsersDiv = document.getElementById("onlineUsers");
const typingIndicator = document.getElementById("typingIndicator");
const sendButton = messageForm.querySelector("button");

// Ask for nickname
const enteredName = prompt("Enter your nickname:");

const nickname =
    enteredName && enteredName.trim()
        ? enteredName.trim().slice(0, 30)
        : "Guest";

let activeRoom = "";
let typingTimer;
let isTyping = false;

// Register nickname
socket.emit("join", nickname);

// Join or switch room
function joinRoom(room) {
    activeRoom = room;

    currentRoom.textContent = `Current Room: ${room}`;

    messagesDiv.innerHTML = "";
    errorMessage.textContent = "";
    typingIndicator.textContent = "";

    socket.emit("join room", room);

    if (isTyping) {
        socket.emit("stop typing");
        isTyping = false;
    }

    clearTimeout(typingTimer);
}

// Join default room
joinRoom(roomSelect.value);

// Handle room switching
roomSelect.addEventListener("change", () => {
    joinRoom(roomSelect.value);
});

// Display chat messages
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

    // Auto-scroll to newest message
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

// Receive online users
socket.on("room users", (users) => {
    onlineUsersDiv.innerHTML = "";

    users.forEach((user) => {
        const userElement = document.createElement("div");

        userElement.className = "online-user";
        userElement.textContent = `🟢 ${user.name}`;

        onlineUsersDiv.appendChild(userElement);
    });
});

// Receive typing indicator
socket.on("typing", (data) => {
    if (data.name !== nickname) {
        typingIndicator.textContent = `${data.name} is typing...`;
    }
});

// Remove typing indicator
socket.on("stop typing", (data) => {
    if (typingIndicator.textContent === `${data.name} is typing...`) {
        typingIndicator.textContent = "";
    }
});

// Receive validation errors
socket.on("error message", (error) => {
    errorMessage.textContent = error;

    setTimeout(() => {
        errorMessage.textContent = "";
    }, 4000);
});

// Enable or disable Send button
function updateSendButton() {
    sendButton.disabled = !textInput.value.trim();
}

textInput.addEventListener("input", () => {
    updateSendButton();

    if (textInput.value.trim()) {
        if (!isTyping) {
            isTyping = true;
            socket.emit("typing");
        }

        clearTimeout(typingTimer);

        typingTimer = setTimeout(() => {
            socket.emit("stop typing");
            isTyping = false;
        }, 1500);
    } else {
        clearTimeout(typingTimer);

        if (isTyping) {
            socket.emit("stop typing");
            isTyping = false;
        }
    }
});

// Send chat message
messageForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const message = textInput.value;

    if (!message.trim()) return;

    socket.emit("chat message", message);

    clearTimeout(typingTimer);

    if (isTyping) {
        socket.emit("stop typing");
        isTyping = false;
    }

    textInput.value = "";
    updateSendButton();
    textInput.focus();
});

// Initial button state
updateSendButton();
