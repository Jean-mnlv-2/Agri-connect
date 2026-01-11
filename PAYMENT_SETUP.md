# Guide de Configuration des Paiements Mobile Money

Ce guide explique comment configurer et utiliser l'intégration des paiements MTN Mobile Money et Orange Money pour AgriConnect.

## 📋 Prérequis

1. Compte développeur MTN MoMo (https://momodeveloper.mtn.com/)
2. Compte développeur Orange Money (https://developer.orange.com/)
3. PostgreSQL
4. Node.js 20+
5. Prisma CLI

## 🚀 Installation

### 1. Configuration de la base de données

```bash
cd backend

# Appliquer les migrations Prisma
npm run prisma:push

# Générer le client Prisma
npm run prisma:generate
```

### 2. Configuration des variables d'environnement

Copiez le fichier `.env.example` vers `.env`:

```bash
cp .env.example .env
```

Modifiez `.env` avec vos vraies clés:

```env
# Configuration de base
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://user:password@localhost:5432/agriconnect
JWT_SECRET=your-secret-key
API_URL=http://localhost:4000

# MTN Mobile Money (Sandbox)
MTN_API_URL=https://sandbox.momodeveloper.mtn.com
MTN_SUBSCRIPTION_KEY=your_subscription_key_here
MTN_API_USER=your_api_user_uuid_here
MTN_API_KEY=your_api_key_here
MTN_ENVIRONMENT=sandbox

# Orange Money (Sandbox)
ORANGE_API_URL=https://api.orange.com
ORANGE_API_KEY=your_client_id_here
ORANGE_CLIENT_SECRET=your_client_secret_here
ORANGE_MERCHANT_KEY=your_merchant_key_here
```

### 3. Configuration MTN Mobile Money (Sandbox)

#### Étape 1: Créer un compte développeur
1. Visitez https://momodeveloper.mtn.com/
2. Inscrivez-vous et connectez-vous
3. Souscrivez au produit "Collections"

#### Étape 2: Générer les clés API (via Postman)

Téléchargez la collection Postman de MTN et exécutez ces requêtes:

**1. Créer un API User:**
```bash
POST {{baseUrl}}/v1_0/apiuser
Headers:
  Ocp-Apim-Subscription-Key: {{subscriptionKey}}
  X-Reference-Id: {{uuid}}
Body:
{
  "providerCallbackHost": "webhook.site"
}
```

**2. Créer une API Key:**
```bash
POST {{baseUrl}}/v1_0/apiuser/{{apiUser}}/apikey
Headers:
  Ocp-Apim-Subscription-Key: {{subscriptionKey}}
```

Sauvegardez l'`apiUser` (UUID) et l'`apiKey` dans votre `.env`.

#### Étape 3: Tester la connexion
```bash
POST {{baseUrl}}/collection/token/
Headers:
  Authorization: Basic base64(apiUser:apiKey)
  Ocp-Apim-Subscription-Key: {{subscriptionKey}}
```

### 4. Configuration Orange Money (Sandbox)

#### Étape 1: Créer un compte développeur
1. Visitez https://developer.orange.com/
2. Créez un compte et connectez-vous
3. Souscrivez à l'API "Orange Money"

#### Étape 2: Obtenir les credentials
1. Allez dans "My Apps"
2. Créez une nouvelle application
3. Ajoutez l'API "Orange Money"
4. Notez votre `Client ID` et `Client Secret`
5. Obtenez votre `Merchant Key` auprès du support Orange

#### Étape 3: Tester la connexion
```bash
POST https://api.orange.com/oauth/v3/token
Headers:
  Authorization: Basic base64(clientId:clientSecret)
  Content-Type: application/x-www-form-urlencoded
Body:
  grant_type=client_credentials
```

## 🧪 Test des Paiements

### Numéros de test MTN (Cameroun)

En mode sandbox, utilisez ces numéros:
- **Succès**: `+237650000001`
- **Échec**: `+237650000002`
- **Timeout**: `+237650000003`

### Numéros de test Orange

Consultez la documentation Orange Money pour votre pays spécifique.

### Test via curl

**1. Initier un paiement:**
```bash
curl -X POST http://localhost:4000/api/payments/orders/{orderId}/pay \
  -H "Authorization: Bearer {your_jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+237650000001"}'
```

**2. Vérifier le statut:**
```bash
curl http://localhost:4000/api/payments/orders/{orderId}/payment-status \
  -H "Authorization: Bearer {your_jwt_token}"
```

### Test via l'interface web

1. Démarrez le backend:
```bash
cd backend
npm run dev
```

2. Démarrez le frontend:
```bash
cd frontend
npm run dev
```

3. Accédez à: `http://localhost:3000/checkout/{orderId}`

## 📊 Schema de Base de Données

Les champs suivants ont été ajoutés au modèle `Order`:

```prisma
model Order {
  // ... champs existants
  transactionId  String?   // ID de transaction du provider
  transactionRef String?   // Référence interne
  paymentPhone   String?   // Numéro utilisé pour le paiement
  paidAt         DateTime? // Date de paiement réussie
}
```

## 🔄 Flux de Paiement

```
1. User clicks "Pay Now" → Frontend
2. POST /api/payments/orders/:orderId/pay → Backend
3. Backend calls MTN/Orange API
4. User receives USSD prompt on phone
5. User enters PIN and confirms
6. Provider sends webhook to backend
7. Backend updates order status
8. Frontend polls for status updates
9. Success/Failure message displayed
```

## 🔐 Webhooks

### Configuration des URLs de webhook

En production, configurez ces URLs dans vos tableaux de bord MTN/Orange:

- **MTN**: `https://yourdomain.com/api/payments/webhooks/mtn`
- **Orange**: `https://yourdomain.com/api/payments/webhooks/orange`

### Sécurité des webhooks

⚠️ **Important**: En production, ajoutez une vérification de signature:

```typescript
// webhooks/mtn.webhook.ts
const signature = req.headers['x-callback-signature'];
const isValid = verifySignature(signature, req.body, WEBHOOK_SECRET);

if (!isValid) {
  return res.status(401).json({ error: 'Invalid signature' });
}
```

## 🐛 Dépannage

### Erreur: "Failed to get access token"

**Solution:**
- Vérifiez que `MTN_SUBSCRIPTION_KEY`, `MTN_API_USER`, et `MTN_API_KEY` sont corrects
- Assurez-vous que votre compte sandbox est actif

### Erreur: "Order not found"

**Solution:**
- Vérifiez que l'orderId existe dans la base de données
- Assurez-vous que l'utilisateur est le propriétaire de la commande

### Le paiement reste en "PENDING"

**Solutions:**
- Vérifiez les logs backend pour les erreurs de webhook
- Testez manuellement le endpoint de statut
- Vérifiez que le numéro de téléphone est au bon format

### Webhooks ne fonctionnent pas en local

**Solution:**
Utilisez ngrok pour exposer votre backend:
```bash
ngrok http 4000
```
Puis configurez l'URL ngrok dans les paramètres MTN/Orange.

## 📱 Intégration Frontend

### Exemple d'utilisation du composant

```tsx
import PaymentCheckout from '@/components/PaymentCheckout';

<PaymentCheckout
  orderId="order_123"
  orderNumber="ORD-2024-001"
  amount={5000}
  currency="XAF"
  paymentMethod="MOBILE_MONEY_MTN"
  onSuccess={() => console.log('Payment successful!')}
  onError={(error) => console.error('Payment failed:', error)}
/>
```

### Personnalisation du composant

Le composant `PaymentCheckout` peut être personnalisé:
- Couleurs selon la marque
- Messages d'instructions
- Durée du polling
- Affichage des erreurs

## 📝 Logs et Monitoring

### Activer les logs détaillés

Les logs sont automatiquement écrits dans la console. En production, utilisez un service comme:
- **Datadog**
- **Sentry**
- **LogRocket**

### Métriques importantes à suivre

- Taux de réussite des paiements
- Temps moyen de confirmation
- Échecs par provider
- Volume de transactions par jour

## 🚀 Passage en Production

### Checklist avant le lancement

- [ ] Variables d'environnement de production configurées
- [ ] `MTN_ENVIRONMENT` changé en `production`
- [ ] URLs de webhook configurées dans les tableaux de bord
- [ ] Vérification de signature activée sur les webhooks
- [ ] Tests de paiement réels effectués
- [ ] Logs et monitoring configurés
- [ ] Plan de support client en place
- [ ] Documentation utilisateur créée

### Migration sandbox → production

1. Changez les URLs API:
```env
MTN_API_URL=https://proxy.momoapi.mtn.com
ORANGE_API_URL=https://api.orange.com
MTN_ENVIRONMENT=production
```

2. Obtenez de nouvelles clés API pour la production
3. Effectuez des tests avec de petits montants réels
4. Surveillez les premiers paiements de près

## 📚 Documentation Complète

- **API Documentation**: Voir `PAYMENT_API.md`
- **MTN Docs**: https://momodeveloper.mtn.com/api-documentation
- **Orange Docs**: https://developer.orange.com/apis

## 🆘 Support

Pour toute question:
1. Vérifiez la documentation API
2. Consultez les logs backend
3. Testez avec les numéros sandbox
4. Contactez le support MTN/Orange si problème provider-specific

---

**Version**: 1.0.0  
**Dernière mise à jour**: Janvier 2025
