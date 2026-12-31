
# SkillMe Chat

A simple chat application built using Node.js and Express.js. Users can send and read messages through a basic web interface.

## Features

- Send messages with a username.
- View all previously sent messages.
- Display message timestamps.
- REST API using GET and POST methods.
- Input validation for empty messages.
- Simple and responsive user interface.
- In-memory message storage.

## Technologies Used

- Node.js
- Express.js
- HTML
- CSS
- JavaScript
- REST API

## Project Structure

skillme-chat/
- public/
  - index.html
  - style.css
  - app.js
- server.js
- .gitignore
- package.json
- README.md

## Installation

1. Clone the repository:

   git clone YOUR_REPOSITORY_URL

2. Navigate to the project folder:

   cd skillme-chat

3. Install dependencies:

   npm install

4. Start the server:

   node server.js

5. Open your browser:

   http://localhost:3000

## API Endpoints

### GET /api/messages

Retrieves all stored messages in JSON format.

### POST /api/messages

Adds a new message.

Request body:

{
  "name": "Pavi",
  "text": "Hello everyone!"
}

Successful response: HTTP 201

Invalid or empty input: HTTP 400

## Storage

Messages are stored in an in-memory JavaScript array. They are lost when the server restarts.

## Learning Outcome

This project demonstrates the request-response model using Express.js, REST API development, frontend-backend communication with Fetch API, and basic input validation.

## Author

Pavithra EP

SkillMe Backend Engineer Internship – Task 1
