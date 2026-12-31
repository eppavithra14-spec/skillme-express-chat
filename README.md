
# ChatPulse
### Real-Time WebSockets Messaging & Collaboration Server

ChatPulse is a real-time chat application built using Node.js, Express, Socket.IO, and SQLite. It supports multiple chat rooms, persistent message history, live online-user lists, and typing indicators.

## Features

- Real-time messaging using Socket.IO
- Three chat rooms: General, Study, and Random
- Nickname-based user identification
- Room-specific message history
- SQLite database for persistent message storage
- Displays the latest 50 messages in each room
- Live online-user lists
- Typing and stop-typing indicators
- Automatic online-user removal on disconnect
- Server-side message validation
- Automatic scrolling to new messages
- Disabled Send button for empty messages
- Responsive mobile-friendly interface

## Technologies Used

- Node.js
- Express.js
- Socket.IO
- SQLite
- better-sqlite3
- HTML5
- CSS3
- JavaScript

## Project Structure

```text
skillme-chat/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── server.js
├── database.js
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/eppavithra14-spec/skillme-express-chat.git
```

### 2. Open the project folder

```bash
cd skillme-express-chat
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the server

```bash
node server.js
```

### 5. Open the application

Visit:

http://localhost:3000

Enter a nickname and start chatting.

## Database

ChatPulse uses SQLite through better-sqlite3.

The application automatically creates a database named `chat.db` and a `messages` table.

The messages table stores:

- id
- room
- name
- text
- created_at

Messages are stored using parameterized SQL statements.

The database file is excluded from Git using `.gitignore`.

## Socket.IO Event Documentation

The following table documents the events used by the application.

| Event | Direction | Payload | Purpose |
|---|---|---|---|
| join | Client → Server | `name` (string) | Registers the user's nickname |
| join room | Client → Server | `room` (string) | Joins or switches a chat room |
| history | Server → Client | Array of message objects | Sends the latest 50 messages |
| chat message | Client → Server | `text` (string) | Sends a new chat message |
| chat message | Server → Room | Message object | Broadcasts a saved message |
| room users | Server → Room | Array of `{ id, name }` | Updates the online-user list |
| typing | Client → Server | No payload | Notifies server that user is typing |
| typing | Server → Others in Room | `{ name }` | Displays typing indicator |
| stop typing | Client → Server | No payload | Notifies server that typing stopped |
| stop typing | Server → Others in Room | `{ name }` | Removes typing indicator |
| system message | Server → Others in Room | Message string | Displays join and leave notifications |
| error message | Server → Client | Error string | Displays validation or server errors |
| disconnect | Socket.IO → Server | No payload | Handles user disconnection |

### Example Payloads

**join**
```javascript
socket.emit("join", "Pavi");
```

**join room**
```javascript
socket.emit("join room", "General");
```

**chat message**
```javascript
socket.emit("chat message", "Hello everyone!");
```

**typing**
```javascript
socket.emit("typing");
```

**stop typing**
```javascript
socket.emit("stop typing");
```

**room users response**
```javascript
[
    { id: "socket123", name: "Pavi" },
    { id: "socket456", name: "Asha" }
]
```

**typing response**
```javascript
{ name: "Asha" }
```

## Validation and Error Handling

- Nicknames must contain 1–30 characters.
- Messages must contain 1–500 characters.
- Only General, Study, and Random rooms are allowed.
- Invalid messages are rejected by the server.
- Database operations use parameterized SQL queries.
- Database and Socket.IO handlers include error handling.
- Disconnected users are removed from the online-user Map.

## How It Works

1. A user connects and registers a nickname.
2. The user joins a selected chat room.
3. The server sends the room's recent message history.
4. The server updates the room's online-user list.
5. Messages are saved to SQLite and broadcast to the room.
6. Typing events are forwarded to other users.
7. When a user switches rooms or disconnects, the online-user list is refreshed.

## Screenshots

### 1. ChatPulse Dashboard
![ChatPulse Dashboard](screenshots/01-chatpulse-dashboard.png)

### 2. Online Users
![Online Users](screenshots/02-online-users.png)

### 3. Typing Indicator
![Typing Indicator](screenshots/03-typing-indicator.png)

### 4. Multiple Chat Rooms
![Multiple Chat Rooms](screenshots/04-chat-rooms.png)

### 5. Persistent Message History
![Message History](screenshots/05-message-history.png)

## Author

Pavithra EP

GitHub: https://github.com/eppavithra14-spec
