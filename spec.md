# Lumora Shop

## Current State
Full ecommerce store for posters, lights, and frames with:
- Product catalog with categories, images, descriptions, and prices in NPR
- Shopping cart for authenticated users
- Stripe checkout integration
- Order management (place order, order history, admin view all orders)
- Admin dashboard (manage products, orders, Stripe config, user roles)
- Internet Identity authentication
- Authorization system where first user to sign in with the admin token becomes admin

## Requested Changes (Diff)

### Add
- Nothing new to add

### Modify
- Fix admin token claim logic: currently if a user signs in WITHOUT the token first, they get registered as a regular user and can never claim admin (even with the correct token) because the system skips re-registration for already-registered users. The fix is: if no admin has been assigned yet AND the correct token is provided, upgrade the caller to admin even if they are already registered as a regular user.

### Remove
- Nothing to remove

## Implementation Plan
1. Regenerate backend with updated access-control logic so that `initialize` upgrades an existing user to admin if no admin has been assigned yet and the correct token is provided.
2. Redeploy.
