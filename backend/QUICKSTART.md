# 🚀 Démarrage rapide - Système d'authentification

## Prérequis

- Node.js 20+ installé
- PostgreSQL en cours d'exécution
- Redis en cours d'exécution
- npm ou yarn installé

## Installation (5 minutes)

### 1. Installer les dépendances
```bash
cd backend
npm install
```

### 2. Configurer l'environnement
```bash
cp .env.example .env
```

Éditer le fichier `.env` avec vos configurations:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/agriconnect
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-change-this
```

### 3. Initialiser la base de données
```bash
npx prisma db push
npx prisma generate
```

### 4. Démarrer le serveur
```bash
npm run dev
```

Le serveur démarre sur `http://localhost:4000`

## Test rapide (2 minutes)

### 1. Vérifier le serveur
```bash
curl http://localhost:4000/health
```
Réponse attendue:
```json
{"status":"ok","timestamp":"2024-01-11T..."}
```

### 2. Créer un utilisateur
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@test.com",
    "phone": "+237123456789",
    "password": "Password123",
    "name": "Test Farmer",
    "role": "FARMER",
    "country": "Cameroon"
  }'
```

Réponse attendue:
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "clx...",
      "email": "farmer@test.com",
      "name": "Test Farmer",
      "role": "FARMER",
      ...
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 3. Se connecter
```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@test.com",
    "password": "Password123"
  }'
```

Sauvegardez le `accessToken` retourné.

### 4. Accéder au profil
```bash
curl http://localhost:4000/auth/me \
  -H "Authorization: Bearer VOTRE_ACCESS_TOKEN"
```

## Tester avec un client HTTP

### Option 1: VS Code avec Rest Client
1. Installer l'extension "Rest Client"
2. Ouvrir `AUTH_EXAMPLES.http`
3. Cliquer sur "Send Request" au-dessus de chaque requête

### Option 2: Postman
1. Créer une nouvelle collection
2. Importer les exemples depuis `AUTH_EXAMPLES.http`
3. Configurer la variable `baseUrl` = `http://localhost:4000`

### Option 3: Thunder Client (VS Code)
1. Installer l'extension "Thunder Client"
2. Créer une nouvelle requête
3. Copier les exemples depuis `AUTH_EXAMPLES.http`

## Tests des 5 rôles

### Farmer (Agriculteur)
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@test.com",
    "phone": "+237111111111",
    "password": "Password123",
    "name": "Jean Farmer",
    "role": "FARMER",
    "country": "Cameroon"
  }'
```

### Buyer (Acheteur)
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "buyer@test.com",
    "phone": "+237222222222",
    "password": "Password123",
    "name": "Marie Buyer",
    "role": "BUYER",
    "country": "Senegal"
  }'
```

### Supplier (Fournisseur)
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "supplier@test.com",
    "phone": "+254333333333",
    "password": "Password123",
    "name": "John Supplier",
    "role": "SUPPLIER",
    "country": "Kenya"
  }'
```

### Delivery Partner (Partenaire de livraison)
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "delivery@test.com",
    "phone": "+233444444444",
    "password": "Password123",
    "name": "Kwame Delivery",
    "role": "DELIVERY_PARTNER",
    "country": "Ghana"
  }'
```

### Admin (Administrateur)
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "phone": "+237555555555",
    "password": "AdminPass123",
    "name": "Admin User",
    "role": "ADMIN",
    "country": "Cameroon"
  }'
```

## Test des middlewares RBAC

Le fichier `src/routes/example.routes.ts` contient des exemples de routes protégées.

Pour les tester, décommentez ces lignes dans `src/index.ts`:
```typescript
import exampleRoutes from './routes/example.routes';
app.use('/examples', exampleRoutes);
```

Puis testez:
```bash
# Route publique
curl http://localhost:4000/examples/public

# Route authentifiée (nécessite un token)
curl http://localhost:4000/examples/authenticated \
  -H "Authorization: Bearer VOTRE_TOKEN"

# Route réservée aux farmers
curl http://localhost:4000/examples/farmer-only \
  -H "Authorization: Bearer TOKEN_DU_FARMER"

# Route réservée aux admins
curl http://localhost:4000/examples/admin-only \
  -H "Authorization: Bearer TOKEN_DE_L_ADMIN"
```

## Test du rate limiting

### Rate limiting global (100 req/15min)
Envoyez plus de 100 requêtes en 15 minutes pour déclencher le rate limit.

### Rate limiting login (5 tentatives/15min)
```bash
# Envoyez 5 requêtes échouées
for i in {1..6}; do
  curl -X POST http://localhost:4000/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"wrong@test.com","password":"wrong"}'
  echo "\nAttempt $i\n"
done
```

La 6ème requête devrait retourner:
```json
{
  "error": "Too many login attempts, please try again after 15 minutes"
}
```

## Vérifier Redis

```bash
# Se connecter à Redis CLI
redis-cli

# Voir toutes les clés
KEYS *

# Voir un refresh token
GET refresh_token:USER_ID

# Voir la blacklist
KEYS blacklist:*

# Voir les tokens de reset
KEYS password_reset:*
```

## Debugging

### Activer les logs détaillés
Dans `.env`:
```env
NODE_ENV=development
```

### Vérifier la connexion PostgreSQL
```bash
npx prisma studio
```
Ouvre un navigateur avec l'interface Prisma Studio.

### Vérifier la connexion Redis
```bash
redis-cli ping
```
Doit retourner: `PONG`

### Erreurs courantes

#### "Redis connection failed"
```bash
# Démarrer Redis
redis-server

# Ou avec Docker
docker run -d -p 6379:6379 redis:alpine
```

#### "Database connection failed"
```bash
# Vérifier PostgreSQL
psql -U user -d agriconnect

# Ou créer la base
createdb agriconnect
```

#### "JWT_SECRET not found"
Vérifiez que le fichier `.env` existe et contient `JWT_SECRET=...`

## Prochaines étapes

1. ✅ Le système d'authentification est prêt
2. 📚 Lire `AUTH_SYSTEM.md` pour la documentation complète
3. 🧪 Tester tous les endpoints avec `AUTH_EXAMPLES.http`
4. 🔐 Intégrer les middlewares dans vos routes existantes
5. 🚀 Déployer en production avec des secrets sécurisés

## Support

- Documentation complète: `AUTH_SYSTEM.md`
- Exemples de requêtes: `AUTH_EXAMPLES.http`
- Résumé d'implémentation: `IMPLEMENTATION_SUMMARY.md`

Bon développement! 🚀
