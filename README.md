# YouApp Backend API

A robust backend service built with **NestJS**, **MongoDB**, **RabbitMQ**, and **Socket.io**.
Features a scalable Microservices architecture for real-time chat and JWT authentication.

## 🚀 Tech Stack

* **Framework:** NestJS
* **Database:** MongoDB (Mongoose)
* **Real-time:** Socket.io (WebSockets)
* **Message Broker:** RabbitMQ (Asynchronous Processing)
* **Documentation:** Swagger UI

## 🛠️ Architecture

The app uses a hybrid architecture:
1.  **HTTP Server:** Handles Authentication & Profile Management.
2.  **WebSocket Gateway:** Handles real-time chat connections.
3.  **RabbitMQ Worker:** Decouples chat persistence from the live socket server for scalability.

## 📦 Installation

```bash
# 1. Clone the repository
git clone <repo-url>

# 2. Install dependencies
npm install

# 3. Set up Environment Variables (.env)
MONGO_URI=mongodb://localhost:27017/youapp
JWT_SECRET=your_super_secret_key
RABBITMQ_URL=amqp://guest:guest@localhost:5672