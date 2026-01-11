# AgriConnect Africa

AgriConnect Africa is an African Agribusiness Progressive Web App (PWA) designed to empower farmers, buyers, suppliers, and delivery partners across the continent. It provides a comprehensive ecosystem for agricultural trade, diagnostics, and payments.

## Features

- **Multi-Role System**: Dedicated interfaces for Farmers, Buyers, Suppliers, Delivery Partners, and Admins.
- **Marketplace**: Buy and sell agricultural products (Cereals, Fruits, Vegetables, etc.).
- **Localized Experience**: Support for 11+ languages and local currencies (XAF, etc.).
- **AI-Powered Diagnostics**: Plant disease detection using AI.
- **Harvest Predictions**: Yield forecasting and best selling period recommendations.
- **Mobile Money Integration**: Support for MTN Mobile Money, Orange Money, and M-Pesa.
- **Offline Capable**: PWA functionality for areas with intermittent connectivity.

## Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand & TanStack Query
- **Internationalization**: next-intl

### Backend
- **Runtime**: Node.js
- **Framework**: Express with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Caching**: Redis
- **AI Integration**: OpenAI & Anthropic SDKs

### Infrastructure
- **Containerization**: Docker & Docker Compose

## Installation

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development without Docker)

### Quick Start (Docker)

1.  Clone the repository:
    ```bash
    git clone https://github.com/Jean-mnlv-2/Agri-connect.git
    cd Agri-connect
    ```

2.  Set up environment variables:
    ```bash
    cp .env.example .env
    ```

3.  Start the application:
    ```bash
    docker-compose up --build
    ```

The services will be available at:
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:4000](http://localhost:4000)

## Environment Setup

Check `.env.example` for all required environment variables. Key variables include:

- `DATABASE_URL`: Connection string for PostgreSQL.
- `REDIS_URL`: Connection string for Redis.
- `JWT_SECRET`: Secret key for authentication.
- `OPENAI_API_KEY`: API key for AI features.

## Development Commands

If running locally without Docker:

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## API Documentation

The API follows RESTful principles.
- Base URL: `http://localhost:4000`
- Health Check: `GET /health`

(Full API documentation to be added)

## Contributing

1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feature/amazing-feature`).
3.  Commit your changes (`git commit -m 'Add some amazing feature'`).
4.  Push to the branch (`git push origin feature/amazing-feature`).
5.  Open a Pull Request.
