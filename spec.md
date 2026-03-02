# Poster, Lights & Frames Shop

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Full ecommerce storefront selling posters, lights, and frames
- Product catalog with 3 categories: Posters, Lights, Frames
- Product pages with name, description, price, image, and stock quantity
- Shopping cart (add/remove items, update quantities, persisted per user session)
- Checkout flow integrated with Stripe for payment
- Order history for logged-in users
- Admin panel to add/edit/delete products and view orders
- User authentication (login/register) via authorization component
- Product image upload via blob-storage component

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend (Motoko):
   - Product data model: id, name, description, price, category (Poster | Light | Frame), imageUrl, stock, createdAt
   - Cart logic: add item, remove item, update quantity, get cart (by session/user)
   - Order model: id, userId, items, total, status, createdAt
   - Admin functions: createProduct, updateProduct, deleteProduct, listAllOrders
   - Public functions: listProducts, getProduct, listProductsByCategory
   - Stripe integration: createCheckoutSession, handleWebhook
   - Authorization: admin vs customer roles

2. Frontend (React):
   - Home/landing page with featured products and category highlights
   - Shop page with category filter tabs (All, Posters, Lights, Frames)
   - Product detail page
   - Shopping cart sidebar/drawer
   - Checkout page (Stripe)
   - Order confirmation page
   - Order history page (authenticated)
   - Admin dashboard: product management (CRUD), order list
   - Login/register pages
