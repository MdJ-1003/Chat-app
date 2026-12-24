# ChatPulse – Real-Time Chat Application

ChatPulse is a real-time chat application built with **Node.js, Express.js, Socket.IO, and SQLite**. It allows multiple users to communicate through different chat rooms, exchange messages instantly, and retrieve previous conversations even after refreshing the browser or restarting the server.

The project was developed as part of my full-stack development internship, with a focus on understanding real-time communication, REST APIs, database persistence, and event-driven application development.

## Features

- **Real-Time Messaging:** Exchange messages instantly using Socket.IO.
- **Multiple Chat Rooms:** Switch between General, Study, Random, and other available rooms.
- **Custom Room Creation:** Create new chat rooms with server-side name validation.
- **Persistent Message History:** Store messages in SQLite and retrieve previous conversations.
- **Dynamic Room Listing:** Newly created rooms are automatically broadcast to connected clients.
- **Room-Specific Messaging:** Messages are delivered only to users in the relevant room.
- **Join and Leave Notifications:** Receive notifications when users enter or leave a room.
- **Message Validation:** Prevent empty messages and messages exceeding 500 characters.
- **Username Validation:** Prevent multiple active users from joining with the same username.
- **Message History:** Retrieve the latest 50 messages for each room.

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and layout |
| JavaScript | Client-side functionality |
| Node.js | Backend runtime |
| Express.js | Server and REST API |
| Socket.IO | Real-time, bidirectional communication |
| SQLite | Persistent data storage |
| better-sqlite3 | SQLite database integration |

## Application Architecture

ChatPulse uses a client-server architecture.

- The frontend communicates with the backend through HTTP and Socket.IO.
- Express handles the server and static frontend files.
- Socket.IO manages connections, room switching, notifications, and real-time messaging.
- SQLite stores room information and chat messages.
- Each message is associated with a room and username.

## Project Structure

```text
ChatPulse/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── database.js
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

1. Clone the repository:

```bash
git clone https://github.com/MdJ-1003/Chat-app.git
```

2. Navigate to the project directory:

```bash
cd Chat-app
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

Alternatively, use:

```bash
npm start
```

5. Open the application:

```text
http://localhost:3000
```

The SQLite database is initialized automatically when the server starts.

## How to Use

1. Open ChatPulse in your browser.
2. Enter a username and join the chat.
3. Select an available room from the sidebar.
4. Exchange messages with other connected users.
5. Create a custom room by entering a room name and selecting **Create Room**.
6. Other connected users will automatically receive the updated room list.
7. Switch between rooms and access their respective message histories.

## Database Design

ChatPulse uses SQLite with two main tables.

### Messages

Stores chat messages with the following fields:

- `id` – Unique message identifier.
- `room` – Associated chat room.
- `username` – Sender's username.
- `text` – Message content.
- `created_at` – Message creation timestamp.

### Rooms

Stores predefined and user-created rooms.

- `id` – Unique room identifier.
- `name` – Unique room name.
- `created_at` – Room creation timestamp.

## What I Learned

Building ChatPulse helped me understand several important backend and full-stack development concepts:

- Implementing REST API endpoints using Express.js.
- Establishing real-time communication using WebSockets through Socket.IO.
- Managing multiple connected clients and chat rooms.
- Handling Socket.IO events and connection lifecycles.
- Integrating SQLite with a Node.js application.
- Using prepared statements for database operations.
- Implementing server-side input validation.
- Managing persistent data and retrieving historical messages.
- Synchronizing application state across multiple connected clients.

## Future Improvements

- Typing indicators.
- Online user lists.
- Improved user interface and responsive design.
- Private messaging between users.
- User authentication and account management.

## Author

**Md Jasimuddin**

GitHub: [MdJ-1003](https://github.com/MdJ-1003)

---

*Built with curiosity, consistency, and a hands-on approach to learning full-stack development.*