# AgriConnect Africa - API Documentation

Base URL: `http://localhost:3000/api/v1`

## Authentication

### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "farmer@example.com",
  "phone": "+237670000000",
  "password": "password123",
  "name": "John Farmer",
  "role": "FARMER",
  "country": "Cameroon",
  "region": "Centre",
  "locale": "fr"
}

Response: 201
{
  "user": {
    "id": "...",
    "email": "farmer@example.com",
    "name": "John Farmer",
    "role": "FARMER",
    ...
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "farmer@example.com",
  "password": "password123"
}

Response: 200
{
  "user": { ... },
  "token": "..."
}
```

### Get Profile
```http
GET /auth/profile
Authorization: Bearer {token}

Response: 200
{
  "id": "...",
  "email": "farmer@example.com",
  "name": "John Farmer",
  "role": "FARMER",
  ...
}
```

## Users API

### Get All Users (ADMIN only)
```http
GET /users?page=1&limit=10
Authorization: Bearer {token}
```

### Get User by ID
```http
GET /users/:id
Authorization: Bearer {token}
```

### Update User
```http
PUT /users/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "New Name",
  "region": "Littoral",
  "locale": "en"
}
```

### Delete User (ADMIN only)
```http
DELETE /users/:id
Authorization: Bearer {token}
```

### Get User's Products
```http
GET /users/:id/products?page=1&limit=10
Authorization: Bearer {token}
```

### Get User's Orders
```http
GET /users/:id/orders?page=1&limit=10
Authorization: Bearer {token}
```

## Products API

### Get All Products
```http
GET /products?category=CEREALS&country=Cameroon&minPrice=1000&maxPrice=10000&isOrganic=true&search=rice&page=1&limit=10&sortBy=createdAt&sortOrder=desc
```

Query Parameters:
- `category`: CEREALS, LEGUMES, TUBERS, FRUITS, VEGETABLES, CASH_CROPS, LIVESTOCK, POULTRY, FISH, DAIRY, SEEDS, FERTILIZERS, EQUIPMENT
- `country`: Country name
- `minPrice`: Minimum price
- `maxPrice`: Maximum price
- `isOrganic`: true/false
- `search`: Search in name and description
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sortBy`: Field to sort by (default: createdAt)
- `sortOrder`: asc/desc (default: desc)

### Get Product by ID
```http
GET /products/:id
```

### Get Categories
```http
GET /products/categories
```

### Get Nearby Products
```http
GET /products/nearby?country=Cameroon&region=Centre
```

### Create Product (FARMER, SUPPLIER, ADMIN)
```http
POST /products
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "name": "Fresh Tomatoes",
  "description": "Organic tomatoes from our farm",
  "category": "VEGETABLES",
  "price": 2500,
  "currency": "XAF",
  "quantity": 100,
  "unit": "kg",
  "location": "Yaoundé",
  "country": "Cameroon",
  "isOrganic": true,
  "images": [file1, file2]
}
```

### Update Product
```http
PUT /products/:id
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "name": "Updated Name",
  "price": 3000,
  "images": [file1]
}
```

### Delete Product
```http
DELETE /products/:id
Authorization: Bearer {token}
```

## Orders API

### Get All Orders
```http
GET /orders?status=PENDING&page=1&limit=10
Authorization: Bearer {token}
```

Filtered by role:
- **BUYER**: Their orders
- **FARMER/SUPPLIER**: Orders containing their products
- **DELIVERY_PARTNER**: Orders assigned to them
- **ADMIN**: All orders

### Get Order by ID
```http
GET /orders/:id
Authorization: Bearer {token}
```

### Create Order (BUYER, ADMIN)
```http
POST /orders
Authorization: Bearer {token}
Content-Type: application/json

{
  "items": [
    {
      "productId": "clxxx",
      "quantity": 10
    }
  ],
  "paymentMethod": "MOBILE_MONEY_MTN",
  "deliveryAddress": "123 Main Street, Yaoundé",
  "pickupAddress": "Farm Location, Douala"
}

Response: 201
{
  "id": "...",
  "orderNumber": "AGR-20260111-00001",
  "totalAmount": 25000,
  "status": "PENDING",
  "items": [...],
  "delivery": {...}
}
```

Payment Methods:
- MOBILE_MONEY_MTN
- MOBILE_MONEY_ORANGE
- MPESA
- CARD
- CASH_ON_DELIVERY

### Update Order Status
```http
PUT /orders/:id/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "CONFIRMED"
}
```

Status values:
- PENDING
- CONFIRMED
- PROCESSING
- SHIPPED
- DELIVERED
- CANCELLED

### Cancel Order
```http
PUT /orders/:id/cancel
Authorization: Bearer {token}
```

## Deliveries API

### Get All Deliveries
```http
GET /deliveries?page=1&limit=10
Authorization: Bearer {token}
```

### Get Delivery by ID
```http
GET /deliveries/:id
Authorization: Bearer {token}
```

### Assign Delivery Partner (ADMIN)
```http
PUT /deliveries/:id/assign
Authorization: Bearer {token}
Content-Type: application/json

{
  "partnerId": "clxxx"
}
```

### Update Delivery Status (DELIVERY_PARTNER, ADMIN)
```http
PUT /deliveries/:id/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "IN_TRANSIT"
}
```

Status values:
- PENDING
- PICKED_UP
- IN_TRANSIT
- OUT_FOR_DELIVERY
- DELIVERED
- FAILED

### Update Tracking Number (ADMIN)
```http
PUT /deliveries/:id/tracking
Authorization: Bearer {token}
Content-Type: application/json

{
  "trackingNumber": "TRK123456789"
}
```

## Reviews API

### Get Product Reviews
```http
GET /reviews/products/:id/reviews
```

### Create Review (BUYER, ADMIN)
```http
POST /reviews/products/:id/reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "rating": 5,
  "comment": "Excellent product!"
}
```

Note: Only buyers who have purchased and received the product can review it.

### Delete Review
```http
DELETE /reviews/:id
Authorization: Bearer {token}
```

## Error Responses

All endpoints may return the following error responses:

```json
{
  "error": "Error message"
}
```

Status codes:
- `400`: Bad Request - Invalid input
- `401`: Unauthorized - Missing or invalid token
- `403`: Forbidden - Insufficient permissions
- `404`: Not Found - Resource not found
- `500`: Internal Server Error

## Pagination Response Format

```json
{
  "data": [...],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

## Order Number Format

Order numbers are generated in the format: `AGR-YYYYMMDD-XXXXX`

Example: `AGR-20260111-00001`

## Delivery Fee Calculation

- Orders ≥ 100,000 XAF: Free delivery
- Orders ≥ 50,000 XAF: 2,000 XAF
- Orders ≥ 20,000 XAF: 3,000 XAF
- Orders < 20,000 XAF: 5,000 XAF

## Redis Caching

Product lists are cached for 5 minutes. Cache is invalidated on:
- POST /products
- PUT /products/:id
- DELETE /products/:id

## Image Upload

- Supported formats: JPEG, JPG, PNG, WEBP
- Max file size: 5MB per image
- Max files per request: 5
- Images are automatically optimized to 800x800px
- Stored in: `/uploads/products/`
