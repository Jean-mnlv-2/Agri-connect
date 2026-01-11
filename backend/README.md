# AgriConnect Backend API

API REST complète pour la plateforme AgriConnect Africa.

## 🚀 Quick Start

### 1. Installation
```bash
cd backend
npm install
```

### 2. Configuration
```bash
cp .env.example .env
```

Configurer les variables d'environnement dans `.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/agriconnect
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
```

### 3. Database Setup
```bash
npm run prisma:generate
npm run prisma:push
```

### 4. Start Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

Le serveur démarre sur `http://localhost:4000`

## 📚 Documentation

Voir [@API_DOCUMENTATION.md](./API_DOCUMENTATION.md) pour la documentation complète des endpoints.

Base URL: `http://localhost:4000/api/v1`

## 🔑 Authentication

Toutes les routes protégées nécessitent un header Authorization:
```
Authorization: Bearer {token}
```

Obtenir un token via:
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

## 📋 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Créer un compte
- `POST /api/v1/auth/login` - Se connecter
- `GET /api/v1/auth/profile` - Profil utilisateur 🔒

### Users
- `GET /api/v1/users` - Liste users 🔒 (ADMIN)
- `GET /api/v1/users/:id` - Détail user 🔒
- `PUT /api/v1/users/:id` - Update user 🔒
- `DELETE /api/v1/users/:id` - Delete user 🔒 (ADMIN)
- `GET /api/v1/users/:id/products` - Produits vendeur 🔒
- `GET /api/v1/users/:id/orders` - Commandes user 🔒

### Products
- `GET /api/v1/products` - Liste produits (filtres, pagination)
- `GET /api/v1/products/:id` - Détail produit
- `GET /api/v1/products/categories` - Liste catégories
- `GET /api/v1/products/nearby` - Produits à proximité
- `POST /api/v1/products` - Créer produit 🔒 (FARMER, SUPPLIER)
- `PUT /api/v1/products/:id` - Update produit 🔒
- `DELETE /api/v1/products/:id` - Delete produit 🔒

### Orders
- `GET /api/v1/orders` - Liste commandes 🔒
- `GET /api/v1/orders/:id` - Détail commande 🔒
- `POST /api/v1/orders` - Créer commande 🔒 (BUYER)
- `PUT /api/v1/orders/:id/status` - Update statut 🔒
- `PUT /api/v1/orders/:id/cancel` - Annuler 🔒

### Deliveries
- `GET /api/v1/deliveries` - Liste livraisons 🔒
- `GET /api/v1/deliveries/:id` - Détail livraison 🔒
- `PUT /api/v1/deliveries/:id/assign` - Assigner livreur 🔒 (ADMIN)
- `PUT /api/v1/deliveries/:id/status` - Update statut 🔒 (DELIVERY_PARTNER)
- `PUT /api/v1/deliveries/:id/tracking` - Update tracking 🔒 (ADMIN)

### Reviews
- `GET /api/v1/reviews/products/:id/reviews` - Reviews produit
- `POST /api/v1/reviews/products/:id/reviews` - Ajouter review 🔒 (BUYER)
- `DELETE /api/v1/reviews/:id` - Supprimer review 🔒

🔒 = Authentication requise

## 🏗️ Architecture

```
backend/src/
├── config/          # Database, Redis, Env
├── middleware/      # Auth, Upload
├── validators/      # Zod schemas
├── services/        # Business logic
├── controllers/     # Request handlers
├── routes/          # API routes
├── types/           # TypeScript types
└── utils/           # Helpers
```

## 🎯 Features

✅ JWT Authentication  
✅ Role-based Authorization (5 rôles)  
✅ Image upload avec optimisation (Sharp)  
✅ Redis caching (produits)  
✅ Pagination sur toutes les listes  
✅ Validation Zod  
✅ Rate limiting  
✅ Security headers (Helmet)  
✅ Génération numéro commande auto  
✅ Calcul frais livraison progressif  
✅ Order number: AGR-YYYYMMDD-XXXXX  

## 🔐 Roles

- **FARMER**: Vendre produits agricoles
- **BUYER**: Acheter produits
- **SUPPLIER**: Vendre équipements/intrants
- **DELIVERY_PARTNER**: Gérer livraisons
- **ADMIN**: Accès complet

## 📦 Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL + Prisma ORM
- **Cache**: Redis
- **Validation**: Zod
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Upload**: Multer + Sharp
- **Security**: Helmet + express-rate-limit

## 🗂️ Database Schema

13 catégories de produits:
- CEREALS, LEGUMES, TUBERS, FRUITS, VEGETABLES
- CASH_CROPS, LIVESTOCK, POULTRY, FISH, DAIRY
- SEEDS, FERTILIZERS, EQUIPMENT

## 📸 Image Upload

- Formats: JPEG, JPG, PNG, WEBP
- Taille max: 5MB par image
- Max: 5 images par requête
- Optimisation auto: 800x800px, quality 85%
- Stockage: `/uploads/products/`

## 🚦 Health Check

```bash
curl http://localhost:4000/health
```

## 📝 License

MIT
