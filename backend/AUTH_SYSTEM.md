# Système d'Authentification AgriConnect

## Vue d'ensemble

Système d'authentification complet avec JWT supportant 5 rôles utilisateurs:
- **FARMER** - Agriculteurs
- **BUYER** - Acheteurs
- **SUPPLIER** - Fournisseurs
- **DELIVERY_PARTNER** - Partenaires de livraison
- **ADMIN** - Administrateurs

## Architecture

```
src/
├── controllers/auth.controller.ts    # Gestion des requêtes/réponses
├── services/auth.service.ts          # Logique métier
├── routes/auth.routes.ts             # Définition des endpoints
├── middleware/
│   ├── auth.middleware.ts            # Vérification JWT
│   ├── role.middleware.ts            # Contrôle d'accès RBAC
│   └── error.middleware.ts           # Gestion des erreurs
├── validators/auth.validator.ts      # Validation des données
├── utils/
│   ├── jwt.utils.ts                  # Génération/vérification tokens
│   ├── password.utils.ts             # Hash bcrypt
│   └── errors.ts                     # Classes d'erreurs
└── types/express.d.ts                # Extension Request
```

## Endpoints

### 1. POST /auth/register
Inscription d'un nouvel utilisateur.

**Body:**
```json
{
  "email": "farmer@example.com",
  "phone": "+237123456789",
  "password": "Password123",
  "name": "John Doe",
  "role": "FARMER",
  "country": "Cameroon",
  "locale": "fr"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "clx...",
      "email": "farmer@example.com",
      "phone": "+237123456789",
      "name": "John Doe",
      "role": "FARMER",
      "country": "Cameroon",
      "locale": "fr",
      "isVerified": false,
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Validation:**
- Email: format valide, unique
- Phone: format international, unique
- Password: min 8 caractères, 1 majuscule, 1 minuscule, 1 chiffre
- Role: FARMER | BUYER | SUPPLIER | DELIVERY_PARTNER | ADMIN

---

### 2. POST /auth/login
Connexion avec email ou téléphone.

**Body:**
```json
{
  "email": "farmer@example.com",
  "password": "Password123"
}
```
OU
```json
{
  "phone": "+237123456789",
  "password": "Password123"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Rate Limiting:** 5 tentatives / 15 minutes par IP

---

### 3. POST /auth/refresh
Rafraîchir le token d'accès.

**Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### 4. POST /auth/logout
Déconnexion (invalide le refresh token).

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "message": "Logged out successfully"
  }
}
```

---

### 5. GET /auth/me
Récupérer le profil utilisateur.

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": "clx...",
    "email": "farmer@example.com",
    "phone": "+237123456789",
    "name": "John Doe",
    "role": "FARMER",
    "country": "Cameroon",
    "locale": "fr",
    "region": null,
    "avatar": null,
    "isVerified": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 6. PUT /auth/me
Mettre à jour le profil.

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Body:**
```json
{
  "name": "John Updated",
  "locale": "en",
  "region": "Centre",
  "avatar": "https://example.com/avatar.jpg"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": "clx...",
    "name": "John Updated",
    "locale": "en",
    "region": "Centre",
    "avatar": "https://example.com/avatar.jpg",
    ...
  }
}
```

---

### 7. POST /auth/forgot-password
Demander un reset de mot de passe.

**Body:**
```json
{
  "email": "farmer@example.com"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "message": "If the email exists, a reset link has been sent",
    "resetToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Note:** Le token est stocké dans Redis avec expiration de 15 minutes.

---

### 8. POST /auth/reset-password
Réinitialiser le mot de passe avec token.

**Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "newPassword": "NewPassword123"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "message": "Password reset successfully"
  }
}
```

---

## Middlewares

### authenticate
Vérifie le token JWT et charge l'utilisateur.

**Usage:**
```typescript
import { authenticate } from './middleware/auth.middleware';

router.get('/protected', authenticate, (req, res) => {
  console.log(req.user); // { id, email, phone, name, role }
});
```

### requireRole
Vérifie que l'utilisateur a l'un des rôles requis.

**Usage:**
```typescript
import { authenticate } from './middleware/auth.middleware';
import { requireRole } from './middleware/role.middleware';

router.post('/products', authenticate, requireRole('FARMER', 'SUPPLIER'), createProduct);
```

**Helpers pré-configurés:**
```typescript
import {
  requireFarmer,
  requireBuyer,
  requireSupplier,
  requireDeliveryPartner,
  requireAdmin,
  requireFarmerOrSupplier,
  requireBuyerOrFarmer,
} from './middleware/role.middleware';

router.get('/farmer-only', authenticate, requireFarmer, handler);
router.get('/admin-only', authenticate, requireAdmin, handler);
```

---

## Sécurité

### Tokens
- **Access Token**: Expire après 15 minutes
- **Refresh Token**: Expire après 7 jours, stocké dans Redis
- **Reset Token**: Expire après 15 minutes, stocké dans Redis

### Rate Limiting
- **Global**: 100 requêtes / 15 min par IP
- **Login**: 5 tentatives / 15 min par IP

### Passwords
- Hash avec bcryptjs (10 salt rounds)
- Validation: min 8 chars, 1 majuscule, 1 minuscule, 1 chiffre
- Jamais retourné dans les réponses API

### Blacklist
- Les refresh tokens sont invalidés lors du logout
- Stockage dans Redis avec TTL de 7 jours
- Les reset tokens sont supprimés après utilisation

---

## Gestion des erreurs

### Classes d'erreurs
```typescript
UnauthorizedError(401)   // Token invalide/expiré
ForbiddenError(403)      // Rôle insuffisant
ValidationError(400)     // Données invalides
NotFoundError(404)       // Ressource introuvable
ConflictError(409)       // Email/phone déjà utilisé
```

### Format de réponse d'erreur
```json
{
  "status": "error",
  "message": "Error message here",
  "stack": "..." // Seulement en development
}
```

---

## Variables d'environnement

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://...
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
```

---

## Redis Keys

```
refresh_token:{userId}       # Refresh tokens actifs
blacklist:{refreshToken}     # Tokens révoqués
password_reset:{userId}      # Tokens de reset
```

---

## Tests avec cURL

### Register
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@example.com",
    "phone": "+237123456789",
    "password": "Password123",
    "name": "John Doe",
    "role": "FARMER",
    "country": "Cameroon"
  }'
```

### Login
```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@example.com",
    "password": "Password123"
  }'
```

### Get Profile
```bash
curl http://localhost:4000/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Intégration dans d'autres routes

```typescript
import { Router } from 'express';
import { authenticate } from './middleware/auth.middleware';
import { requireRole } from './middleware/role.middleware';

const router = Router();

router.get('/products', authenticate, getProducts);

router.post(
  '/products',
  authenticate,
  requireRole('FARMER', 'SUPPLIER'),
  createProduct
);

router.put(
  '/products/:id',
  authenticate,
  requireRole('FARMER', 'SUPPLIER'),
  updateProduct
);

router.delete(
  '/products/:id',
  authenticate,
  requireRole('FARMER', 'SUPPLIER', 'ADMIN'),
  deleteProduct
);

export default router;
```

---

## Notes importantes

1. **Ne jamais retourner le password hashé** dans les réponses API
2. **Toujours utiliser authenticate** avant les middlewares de rôle
3. **Refresh tokens sont stockés dans Redis** avec TTL
4. **Les tokens de reset expirent après 15 minutes**
5. **Rate limiting spécifique sur /auth/login** pour prévenir le brute force
6. **Tous les refresh tokens sont invalidés** lors d'un reset de mot de passe
