# SkillMe Chat

A real-time chat application built using Node.js, Express, Socket.IO, and SQLite.

## Features

- Real-time messaging using Socket.IO
- Multiple chat rooms: General, Study, and Random
- Nickname-based user identification
- Room switching
- Separate message history for each room
- SQLite database for persistent message storage
- Displays the latest 50 messages when joining a room
- Server-side message validation
- Handles invalid messages and database errors

## Technologies Used

- Node.js
- Express.js
- Socket.IO
- SQLite
- better-sqlite3
- HTML
- CSS
- JavaScript

## Installation

1. Clone the repository:

   git clone https://github.com/eppavithra14-spec/skillme-express-chat.git

2. Open the project folder:

   cd skillme-express-chat

3. Install dependencies:

   npm install

4. Start the server:

   node server.js

5. Open in your browser:

   http://localhost:3000

## Database

The application automatically creates a SQLite database named `chat.db` and a `messages` table.

Messages are stored with:
- ID
- Room
- Username
- Message text
- Creation timestamp

The database file is excluded from Git using `.gitignore`.

## Validation

- Nicknames must contain 1-30 characters.
- Messages must contain 1-500 characters.
- Only allowed rooms can be joined.
- SQL queries use parameterized statements.

## Author

Pavithra EP