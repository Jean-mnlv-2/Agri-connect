# Payment API Documentation

## Overview
This API handles Mobile Money payments for AgriConnect, supporting MTN Mobile Money and Orange Money.

## Base URL
```
http://localhost:4000/api/payments
```

## Authentication
All payment endpoints (except webhooks) require Bearer token authentication:
```
Authorization: Bearer <jwt_token>
```

---

## Endpoints

### 1. Initiate Payment

Initiates a Mobile Money payment for an order.

**Endpoint:** `POST /orders/:orderId/pay`

**Authentication:** Required

**Request Body:**
```json
{
  "phoneNumber": "+237670000000"
}
```

**Response:**
```json
{
  "success": true,
  "transactionId": "uuid-v4",
  "referenceId": "uuid-v4",
  "status": "PENDING",
  "message": "Payment request sent. Please check your phone to confirm the transaction."
}
```

**Status Codes:**
- `200` - Payment initiated successfully
- `400` - Invalid request or order already paid
- `401` - Unauthorized
- `403` - Forbidden (not order owner)
- `404` - Order not found
- `500` - Server error

---

### 2. Check Payment Status

Checks the current status of a payment.

**Endpoint:** `GET /orders/:orderId/payment-status`

**Authentication:** Required

**Response:**
```json
{
  "orderId": "order_123",
  "orderNumber": "ORD-2024-001",
  "paymentStatus": "SUCCESSFUL",
  "transactionId": "uuid-v4",
  "amount": 5000,
  "currency": "XAF",
  "reason": null
}
```

**Payment Statuses:**
- `PENDING` - Payment initiated, awaiting confirmation
- `SUCCESSFUL` - Payment completed successfully
- `FAILED` - Payment failed
- `CANCELLED` - Payment cancelled by user

**Status Codes:**
- `200` - Status retrieved successfully
- `400` - No transaction found
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Order not found
- `500` - Server error

---

### 3. Refund Payment

Initiates a refund for a paid order (MTN only, not supported by Orange Money).

**Endpoint:** `POST /orders/:orderId/refund`

**Authentication:** Required

**Request Body (optional):**
```json
{
  "amount": 2500
}
```
If no amount specified, full order amount will be refunded.

**Response:**
```json
{
  "success": true,
  "transactionId": "original-transaction-id",
  "refundId": "uuid-v4",
  "status": "PENDING",
  "message": "Refund request submitted"
}
```

**Status Codes:**
- `200` - Refund initiated
- `400` - Order not paid or invalid
- `401` - Unauthorized
- `404` - Order not found
- `500` - Server error

---

## Webhooks

Webhooks are used by payment providers to notify your system about payment status changes.

### MTN Mobile Money Webhook

**Endpoint:** `POST /webhooks/mtn`

**Authentication:** None (verify signature in production)

**Expected Payload:**
```json
{
  "externalId": "order_id",
  "status": "SUCCESSFUL",
  "amount": "5000",
  "currency": "XAF",
  "reason": null
}
```

### Orange Money Webhook

**Endpoint:** `POST /webhooks/orange`

**Authentication:** None (verify signature in production)

**Expected Payload:**
```json
{
  "order_id": "order_id",
  "status": "SUCCESS",
  "amount": 5000,
  "currency": "XAF",
  "message": null
}
```

---

## Payment Flow

### User Payment Flow

1. **User creates an order** (separate order API)
2. **User initiates payment:**
   ```bash
   POST /api/payments/orders/{orderId}/pay
   {
     "phoneNumber": "+237670000000"
   }
   ```
3. **User receives USSD prompt on phone**
4. **User confirms payment on phone**
5. **Backend receives webhook notification**
6. **User/Frontend polls for payment status:**
   ```bash
   GET /api/payments/orders/{orderId}/payment-status
   ```

### Polling Recommendations

- Poll every 5 seconds for the first 30 seconds
- Then poll every 10 seconds up to 2 minutes
- Display timeout message after 2 minutes
- User can manually check status later

---

## Error Responses

All errors follow this format:
```json
{
  "error": "Error message",
  "message": "Detailed error description"
}
```

---

## Payment Methods

Supported payment methods in Order schema:
- `MOBILE_MONEY_MTN` - MTN Mobile Money
- `MOBILE_MONEY_ORANGE` - Orange Money
- `MPESA` - (Future implementation)
- `CARD` - (Not implemented)
- `CASH_ON_DELIVERY` - (Not implemented)

---

## Testing

### MTN Mobile Money Sandbox

1. Create sandbox account at https://momodeveloper.mtn.com/
2. Subscribe to Collections product
3. Create API user and key using Postman collection
4. Test phone numbers (Cameroon):
   - `+237650000001` - Success scenario
   - `+237650000002` - Failure scenario

### Orange Money Sandbox

1. Register at https://developer.orange.com/
2. Subscribe to Orange Money API
3. Use test credentials
4. Test phone numbers vary by country

---

## Security Recommendations

### Production Checklist

- [ ] Enable webhook signature verification
- [ ] Use HTTPS only
- [ ] Rotate API keys regularly
- [ ] Implement rate limiting on payment endpoints
- [ ] Log all payment transactions for audit
- [ ] Set up monitoring alerts for failed payments
- [ ] Use environment variables for all secrets
- [ ] Implement retry logic for webhook deliveries
- [ ] Add idempotency keys to prevent duplicate payments
- [ ] Validate phone numbers before initiating payment

### Webhook Security

In production, verify webhook signatures:

**MTN MoMo:**
- Check `X-Callback-Signature` header
- Verify against your webhook secret

**Orange Money:**
- Validate request origin
- Verify payload signature if provided

---

## Database Schema

```prisma
model Order {
  id             String        @id @default(cuid())
  orderNumber    String        @unique
  totalAmount    Float
  currency       String        @default("XAF")
  paymentMethod  PaymentMethod
  paymentStatus  PaymentStatus @default(PENDING)
  transactionId  String?       // Payment provider transaction ID
  transactionRef String?       // Internal reference
  paymentPhone   String?       // Phone number used for payment
  paidAt         DateTime?     // Payment completion timestamp
}
```

---

## Example Frontend Implementation

```typescript
// Initiate payment
const response = await fetch(`/api/payments/orders/${orderId}/pay`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  },
  body: JSON.stringify({
    phoneNumber: '+237670000000',
  }),
});

const { success, message } = await response.json();

if (success) {
  // Start polling for status
  const pollStatus = setInterval(async () => {
    const statusRes = await fetch(`/api/payments/orders/${orderId}/payment-status`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    
    const { paymentStatus } = await statusRes.json();
    
    if (paymentStatus === 'SUCCESSFUL') {
      clearInterval(pollStatus);
      // Show success message
    } else if (paymentStatus === 'FAILED') {
      clearInterval(pollStatus);
      // Show error message
    }
  }, 5000);
  
  // Stop polling after 2 minutes
  setTimeout(() => clearInterval(pollStatus), 120000);
}
```

---

## Support

For issues or questions about payment integration:
- Check logs in backend console
- Verify environment variables are set correctly
- Test with sandbox credentials first
- Contact payment provider support for provider-specific issues
