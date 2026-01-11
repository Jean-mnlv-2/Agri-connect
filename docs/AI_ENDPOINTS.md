# Endpoints d'Intégration IA - AgriConnect Africa

## Vue d'ensemble

Ce document décrit l'implémentation des endpoints d'intégration IA pour le diagnostic de maladies des plantes et les prédictions de récoltes utilisant OpenAI GPT-4.

## Architecture Backend

### Structure des dossiers

```
backend/src/
├── services/ai/
│   ├── index.ts                           # Client OpenAI configuré
│   ├── plant-diagnostic.service.ts        # Service diagnostic plantes
│   └── harvest-prediction.service.ts      # Service prédictions récoltes
├── prompts/
│   ├── plant-diagnostic.prompt.ts         # Prompts multilingues (en, fr, sw, ha, am)
│   └── harvest-prediction.prompt.ts       # Prompts multilingues
├── controllers/
│   └── ai.controller.ts                   # Contrôleurs AI
├── routes/
│   └── ai.routes.ts                       # Routes API
└── middleware/
    ├── auth.middleware.ts                 # Authentification JWT
    ├── upload.middleware.ts               # Upload d'images (multer)
    └── rate-limit.middleware.ts           # Rate limiting par rôle
```

## Endpoints API

### Diagnostic des Plantes

#### POST `/api/ai/diagnostics`

Analyse une image de plante pour détecter les maladies.

**Authentification:** Required  
**Rate Limit:** 10/heure (FREE), 50/heure (FARMER_PLUS), 200/heure (BUSINESS), Illimité (ENTERPRISE)

**Request:**
```bash
curl -X POST http://localhost:4000/api/ai/diagnostics \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "image=@plant.jpg" \
  -F "locale=fr" \
  -F "cropType=Tomate" \
  -F "symptoms=Taches brunes sur les feuilles"
```

**Response:**
```json
{
  "id": "clx...",
  "disease": "Mildiou de la tomate",
  "confidence": 0.92,
  "description": "Le mildiou est une maladie fongique courante...",
  "treatment": "Appliquer un fongicide à base de cuivre...",
  "prevention": [
    "Espacer correctement les plants",
    "Éviter l'arrosage par aspersion",
    "Retirer les feuilles infectées"
  ],
  "severity": "high",
  "isHealthy": false
}
```

#### GET `/api/ai/diagnostics`

Récupère l'historique des diagnostics de l'utilisateur.

**Query params:**
- `limit` (optionnel): Nombre de résultats (défaut: 10)

#### GET `/api/ai/diagnostics/:id`

Récupère un diagnostic spécifique.

### Prédictions de Récoltes

#### POST `/api/ai/predictions`

Génère une prédiction de récolte avec insights marché.

**Request:**
```json
{
  "crop": "Maïs",
  "region": "Dakar, Sénégal",
  "plantingDate": "2025-06-15",
  "farmSize": 2.5,
  "locale": "fr",
  "soilType": "Argileux",
  "irrigationType": "Goutte à goutte",
  "previousYield": 3.2
}
```

**Response:**
```json
{
  "id": "clx...",
  "expectedYield": 3.8,
  "yieldUnit": "tons/ha",
  "harvestDate": {
    "earliest": "2025-10-15",
    "optimal": "2025-11-01",
    "latest": "2025-11-20"
  },
  "priceRange": {
    "min": 150000,
    "max": 200000,
    "currency": "XAF"
  },
  "bestSellingPeriod": "Vendre pendant la saison sèche (novembre-décembre) pour maximiser les prix",
  "recommendations": [
    "Appliquer de l'engrais NPK 15-15-15 à 30 jours après plantation",
    "Surveiller les ravageurs pendant la floraison",
    "Récolter lorsque l'humidité du grain est inférieure à 25%"
  ],
  "marketTrends": "La demande de maïs augmente pendant la période de soudure..."
}
```

#### GET `/api/ai/predictions`

Récupère l'historique des prédictions.

#### GET `/api/ai/predictions/:id`

Récupère une prédiction spécifique.

## Rate Limiting

Les limites par heure selon le rôle utilisateur :

| Rôle          | Limite/heure |
|---------------|--------------|
| FREE          | 10           |
| FARMER_PLUS   | 50           |
| BUSINESS      | 200          |
| ENTERPRISE    | Illimité     |

Headers de réponse:
- `X-RateLimit-Limit`: Limite totale
- `X-RateLimit-Remaining`: Requêtes restantes

Erreur 429 si limite dépassée:
```json
{
  "error": "Rate limit exceeded",
  "limit": 10,
  "resetAt": "2025-01-11T15:00:00.000Z"
}
```

## Configuration

### Variables d'environnement

```env
OPENAI_API_KEY=sk-...
AI_PROVIDER=openai
```

### Modèles utilisés

- **Diagnostic plantes:** `gpt-4o` (vision)
- **Prédictions récoltes:** `gpt-4o`

## Prompts

### Diagnostic des Plantes

Prompts multilingues disponibles: Anglais, Français, Swahili, Hausa, Amharique

Considère les maladies africaines courantes:
- Mosaïque du manioc
- Nécrose létale du maïs
- Flétrissement bactérien de la banane
- Rouille du caféier
- Mildiou de la tomate
- Pourriture noire du cacaoyer

### Prédictions de Récoltes

Prend en compte:
- Cycles de croissance spécifiques à l'Afrique
- Saisons des pluies/sèches
- Dynamiques de marché locales
- Défis de stockage et transport

## Frontend

### Pages

#### `/[locale]/dashboard/farmer/diagnostics`

Interface de diagnostic des plantes avec:
- Upload d'image (drag & drop)
- Formulaire avec champs optionnels
- Affichage du résultat avec badge de sévérité
- Historique des diagnostics

#### `/[locale]/dashboard/farmer/predictions`

Interface de prédictions de récoltes avec:
- Formulaire de saisie de données culturales
- Affichage du rendement, dates, prix
- Recommandations et tendances marché
- Historique des prédictions

### API Client

```typescript
import { aiApi } from '@/lib/api';

const diagnostic = await aiApi.createDiagnostic(formData);
const prediction = await aiApi.createPrediction(data);
```

## Base de données

### Modèles Prisma

```prisma
model PlantDiagnostic {
  id          String   @id @default(cuid())
  userId      String
  imageUrl    String
  disease     String?
  confidence  Float?
  description String?
  treatment   String?
  prevention  String[]
  severity    String?
  locale      String
  provider    String   @default("openai")
  createdAt   DateTime @default(now())
}

model HarvestPrediction {
  id                String   @id @default(cuid())
  userId            String
  crop              String
  region            String
  plantingDate      DateTime
  farmSize          Float
  expectedYield     Float?
  yieldUnit         String?
  priceMin          Float?
  priceMax          Float?
  currency          String   @default("XAF")
  bestSellingPeriod String?
  recommendations   String[]
  locale            String
  createdAt         DateTime @default(now())
}
```

## Sécurité

- **Authentification JWT** sur tous les endpoints
- **Rate limiting** par utilisateur et rôle
- **Validation** des inputs (multer pour images)
- **Taille max image:** 10MB
- **Formats acceptés:** JPEG, PNG, WebP

## Tests

### Test du diagnostic

```bash
curl -X POST http://localhost:4000/api/ai/diagnostics \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "image=@test-plant.jpg" \
  -F "locale=fr"
```

### Test de la prédiction

```bash
curl -X POST http://localhost:4000/api/ai/predictions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "crop": "Riz",
    "region": "Abidjan",
    "plantingDate": "2025-06-01",
    "farmSize": 1.5,
    "locale": "fr"
  }'
```

## Améliorations futures

- [ ] Support de l'upload via URL d'image
- [ ] Cache des résultats similaires (Redis)
- [ ] Export PDF des diagnostics/prédictions
- [ ] Notifications push pour alertes maladies
- [ ] Intégration avec données météo en temps réel
- [ ] Support de photos multiples pour un diagnostic
- [ ] Comparaison avec diagnostics précédents
- [ ] Recommandations personnalisées basées sur l'historique
