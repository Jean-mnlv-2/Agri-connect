# 🌾 AgriConnect Africa

**Pan-African Agricultural Marketplace and Digital Extension Platform**

AgriConnect Africa is a progressive web application (PWA) designed to revolutionize agriculture across Africa by connecting farmers directly with buyers, providing AI-powered agricultural assistance in local languages, and enabling seamless mobile money transactions.

---

## ✨ Features

### 🛒 **Marketplace**
- Direct farmer-to-buyer connections across Africa
- Multi-currency support (XAF, KES, NGN, ZAR, etc.)
- Product listings with images, ratings, and reviews
- Real-time inventory management
- Order tracking and delivery integration

### 🤖 **AI-Powered Agricultural Assistant**
- **Plant Disease Diagnostics**: Upload crop images for instant disease identification
- **Harvest Predictions**: AI-powered yield forecasting and pricing insights
- **Expert Advice**: Contextual farming guidance in 11 local languages
- Powered by OpenAI GPT-4 and Anthropic Claude

### 🌍 **Multilingual Support**
Support for 11 African languages:
- English (en)
- French (fr)
- Arabic (ar)
- Swahili (sw)
- Hausa (ha)
- Amharic (am)
- Yoruba (yo)
- Igbo (ig)
- Zulu (zu)
- Portuguese (pt)
- Spanish (es)

### 💰 **Mobile Money Integration**
- MTN Mobile Money
- Orange Money
- M-Pesa
- Cash on Delivery

### 📱 **Progressive Web App**
- Works offline with service workers
- Installable on mobile devices
- Optimized for low-bandwidth connections
- Push notifications for orders and updates

---

## 🏗️ Tech Stack

### **Frontend**
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 3.4
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod validation
- **Internationalization**: next-intl
- **Animations**: Framer Motion
- **HTTP Client**: Axios

### **Backend**
- **Runtime**: Node.js 20
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL 15
- **Cache**: Redis
- **Authentication**: JWT (jsonwebtoken)
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: Zod, express-validator
- **File Upload**: Multer + Sharp (image processing)

### **AI/ML**
- OpenAI GPT-4 (Primary)
- Anthropic Claude (Alternative)
- Plant disease detection via vision models
- Harvest prediction models

### **Infrastructure**
- **Containerization**: Docker + Docker Compose
- **Database**: PostgreSQL 15
- **Cache**: Redis
- **Deployment**: Ready for Vercel (Frontend) + Railway/Render (Backend)

---

## 📁 Project Structure

```
agriconnect-africa/
├── frontend/                 # Next.js 14 PWA
│   ├── public/
│   │   ├── manifest.json    # PWA manifest
│   │   ├── icons/           # App icons
│   │   └── locales/         # Translation files (11 languages)
│   ├── src/
│   │   ├── app/             # Next.js App Router pages
│   │   ├── components/      # Reusable React components
│   │   ├── lib/             # Utilities and API client
│   │   ├── hooks/           # Custom React hooks
│   │   ├── stores/          # Zustand stores
│   │   ├── types/           # TypeScript type definitions
│   │   └── styles/          # Global styles
│   ├── Dockerfile
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/                  # Express + TypeScript API
│   ├── src/
│   │   ├── index.ts         # Server entry point
│   │   ├── config/          # Configuration (DB, Redis, env)
│   │   ├── middleware/      # Auth, error handling, validation
│   │   ├── routes/          # API route handlers
│   │   ├── controllers/     # Business logic
│   │   ├── services/        # External services (AI, payments)
│   │   └── utils/           # Helper functions
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml        # Multi-container setup
├── .env.example              # Environment variables template
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: 20.x or higher
- **npm**: 10.x or higher
- **PostgreSQL**: 15.x or higher
- **Redis**: Latest (optional, for caching)
- **Docker**: (Optional, for containerized development)

### Installation

#### **1. Clone the Repository**
```bash
git clone https://github.com/Jean-mnlv-2/Agri-connect.git
cd Agri-connect
```

#### **2. Environment Setup**
```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your configuration
nano .env
```

**Required Environment Variables:**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/agriconnect
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
OPENAI_API_KEY=sk-your-openai-api-key  # Or ANTHROPIC_API_KEY
```

#### **3. Backend Setup**
```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start development server
npm run dev
```

Backend will run on `http://localhost:4000`

#### **4. Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`

---

## 🐳 Docker Setup (Recommended)

Run the entire stack with Docker:

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

**Services:**
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

---

## 📊 Database Schema

The Prisma schema includes:
- **User**: Farmers, buyers, suppliers, delivery partners, admins
- **Product**: Agricultural products with categories, pricing, location
- **Order**: Order management with payment and delivery tracking
- **Subscription**: Tiered subscription plans (Free, Farmer Plus, Business, Enterprise)
- **ChatMessage**: AI chat history
- **Review**: Product reviews and ratings
- **PlantDiagnostic**: AI-powered plant disease detection results
- **HarvestPrediction**: AI-generated harvest forecasts

### Database Commands

```bash
# Generate Prisma client
npm run prisma:generate

# Create new migration
npm run prisma:migrate

# Open Prisma Studio (GUI)
npm run prisma:studio
```

---

## 🌐 API Documentation

### **Authentication**
```
POST /api/auth/register    # User registration
POST /api/auth/login       # User login
POST /api/auth/refresh     # Refresh JWT token
```

### **Products**
```
GET    /api/products           # List all products
GET    /api/products/:id       # Get product details
POST   /api/products           # Create product (auth required)
PUT    /api/products/:id       # Update product (auth required)
DELETE /api/products/:id       # Delete product (auth required)
```

### **Orders**
```
GET    /api/orders             # List user orders (auth required)
GET    /api/orders/:id         # Get order details (auth required)
POST   /api/orders             # Create order (auth required)
PUT    /api/orders/:id/status  # Update order status (auth required)
```

### **AI Services**
```
POST /api/ai/chat              # Agricultural advice chat
POST /api/ai/diagnose          # Plant disease diagnosis
POST /api/ai/predict-harvest   # Harvest prediction
```

---

## 🔐 Security

- **JWT Authentication**: Secure token-based auth with 7-day expiry
- **Password Hashing**: bcryptjs with salt rounds
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Helmet.js**: HTTP security headers
- **CORS**: Configured for allowed origins
- **Input Validation**: Zod schemas + express-validator
- **SQL Injection Protection**: Prisma ORM parameterized queries

---

## 🌍 Internationalization (i18n)

AgriConnect uses `next-intl` for comprehensive multilingual support:

### Adding a New Language
1. Create a new locale file: `frontend/public/locales/{locale}.json`
2. Add locale code to `frontend/src/i18n.ts`:
   ```typescript
   export const locales = ['en', 'fr', 'ar', 'sw', 'ha', 'am', 'yo', 'ig', 'zu', 'pt', 'es', 'new-locale'];
   ```
3. Translate all keys from `en.json`

---

## 📱 Mobile Money Integration

### MTN Mobile Money
```env
MTN_API_URL=https://sandbox.momodeveloper.mtn.com
MTN_SUBSCRIPTION_KEY=your-key
MTN_ENVIRONMENT=sandbox
```

### Orange Money
```env
ORANGE_API_URL=https://api.orange.com
ORANGE_API_KEY=your-key
```

### M-Pesa
```env
MPESA_CONSUMER_KEY=your-key
MPESA_CONSUMER_SECRET=your-secret
```

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

---

## 🚀 Deployment

### **Frontend (Vercel)**
1. Push to GitHub
2. Import project to Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL`
   - `NEXT_PUBLIC_APP_NAME`
4. Deploy

### **Backend (Railway/Render)**
1. Connect GitHub repository
2. Add environment variables (all from `.env.example`)
3. Configure PostgreSQL and Redis add-ons
4. Deploy

---

## 🤝 Contributing

We welcome contributions from the community!

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Standards
- **TypeScript**: Strict mode enabled
- **Linting**: ESLint with Next.js config
- **Formatting**: Prettier (recommended)
- **Commit Messages**: Conventional Commits format

---

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details

---

## 🙏 Acknowledgments

- **OpenAI** & **Anthropic** for AI capabilities
- **Next.js** & **Vercel** for the amazing framework
- **Prisma** for the excellent ORM
- African farming communities for inspiration and feedback

---

## 📞 Support

- **Email**: support@agriconnect.africa
- **Discord**: [Join our community](https://discord.gg/agriconnect)
- **Documentation**: [docs.agriconnect.africa](https://docs.agriconnect.africa)

---

## 🗺️ Roadmap

- [ ] Weather API integration for farming forecasts
- [ ] Blockchain-based supply chain tracking
- [ ] Video consultations with agricultural experts
- [ ] Microfinance integration for farmer loans
- [ ] IoT sensor integration for precision agriculture
- [ ] Mobile apps (iOS & Android via React Native)

---

**Built with ❤️ for African farmers by the AgriConnect team**
