
const messagesDiv = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");

const nameInput = document.getElementById("name");
const textInput = document.getElementById("text");

// GET: Load all messages
async function loadMessages() {
    try {
        const response = await fetch("/api/messages");
        const messages = await response.json();

        messagesDiv.replaceChildren();

        if (messages.length === 0) {
            messagesDiv.textContent = "No messages yet. Start chatting!";
            return;
        }

        messages.forEach((msg) => {
            const messageDiv = document.createElement("div");
            messageDiv.className = "message";

            const name = document.createElement("strong");
            name.textContent = msg.name;

            const content = document.createElement("p");
            content.textContent = msg.text;

            const time = document.createElement("small");
            time.textContent = new Date(msg.time).toLocaleTimeString();

            messageDiv.append(name, content, time);
            messagesDiv.appendChild(messageDiv);
        });

    } catch (error) {
        messagesDiv.textContent = "Unable to load messages.";
        console.error(error);
    }
}

// POST: Send a new message
messageForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const text = textInput.value.trim();

    if (!name || !text) {
        alert("Please enter your name and message.");
        return;
    }

    try {
        const response = await fetch("/api/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, text })
        });

        if (!response.ok) {
            throw new Error("Failed to send message");
        }

        textInput.value = "";

        await loadMessages();

    } catch (error) {
        alert(error.message);
    }
});

// Load messages when page opens
loadMessages();
