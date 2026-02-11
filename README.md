# YouApp Technical Challenge - Backend

This is a full-stack backend built with **NestJS**, **MongoDB**, and **RabbitMQ**, containerized with **Docker**.

## Quick Start
1. **Clone the repository**
2. **Setup Environment**: Copy `.env.template` to `.env` and add your MongoDB Atlas URI.
3. **Run with Docker**:
   ```bash
   docker-compose up --build

## Testing
The project includes unit tests for core business logic (Zodiac & Horoscope calculations).
To run tests:
```bash
npm test