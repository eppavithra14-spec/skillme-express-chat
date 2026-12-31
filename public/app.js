
// Connect to Socket.IO server
const socket = io();

// Get HTML elements
const messagesDiv = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");
const textInput = document.getElementById("text");

// Ask user for nickname
const enteredName = prompt("Enter your nickname:");

const nickname =
    enteredName && enteredName.trim()
        ? enteredName.trim()
        : "Guest";

// Join chat
socket.emit("join", nickname);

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
        message.time
    ).toLocaleTimeString();

    messageElement.appendChild(nameElement);
    messageElement.appendChild(textElement);
    messageElement.appendChild(timeElement);

    messagesDiv.appendChild(messageElement);

    // Automatically scroll to latest message
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Receive previous messages
socket.on("history", (messages) => {
    messagesDiv.innerHTML = "";

    messages.forEach((message) => {
        displayMessage(message);
    });
});

// Receive new chat messages
socket.on("chat message", (message) => {
    displayMessage(message);
});

// Receive join and leave notifications
socket.on("system message", (notice) => {
    const noticeElement = document.createElement("p");

    noticeElement.className = "system-message";
    noticeElement.textContent = notice;

    messagesDiv.appendChild(noticeElement);

    messagesDiv.scrollTop = messagesDiv.scrollHeight;
});

// Send a message
messageForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const message = textInput.value.trim();

    if (!message) {
        return;
    }

    socket.emit("chat message", message);

    textInput.value = "";
    textInput.focus();
});
