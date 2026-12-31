
# SkillMe Chat – Real-Time Messaging Application

A real-time chat application built using Node.js, Express.js and Socket.IO as part of my SkillMe Backend Engineer Internship.

## Features

- Real-time messaging without page refresh.
- Nickname support for users.
- Instant message broadcasting to all connected users.
- Join and leave notifications.
- Previous message history for newly connected users.
- Chat bubbles with separate alignment for own and other users' messages.
- Input validation to prevent empty messages.

## Technologies Used

- Node.js
- Express.js
- Socket.IO
- HTML
- CSS
- JavaScript

## Installation

Clone the repository:

```bash
git clone https://github.com/eppavithra14-spec/skillme-express-chat.git
```

Move into the project folder:

```bash
cd skillme-chat
```

Install dependencies:

```bash
npm install
```

Start the server:

```bash
node server.js
```

Open the application:

```text
http://localhost:3000
```

## Socket.IO Events

| Event | Purpose |
|---|---|
| connection | Handles new connections |
| join | Registers the user's nickname |
| history | Sends previous messages |
| chat message | Sends and broadcasts messages |
| system message | Displays join and leave notices |
| disconnect | Handles user disconnection |

## Storage

Messages are stored in an in-memory array. They remain available while the server is running and are cleared when the server restarts.

## Learning Outcomes

- Understanding HTTP and WebSocket communication.
- Creating a real-time application using Socket.IO.
- Handling client-server events.
- Broadcasting messages to multiple connected users.
- Managing user connections and disconnections.

## Internship

**Program:** SkillMe Backend Engineer Internship  
**Project:** SkillMe Chat – Real-Time Messaging Application  
**Week:** 1 and Week 2

## Author

Pavithra EP
