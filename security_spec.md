# Security Specification - HATTRIX

## 1. Data Invariants
- A product must have a name, price, and category.
- Only users with the 'admin' role in their user document can modify products.
- Users can only read their own orders and profile.
- Users can create their own profile but cannot set their own role to 'admin'.
- Orders must have a valid items list and total.

## 2. The "Dirty Dozen" Payloads (Forbidden)

### Identity & Spoofing
1. **Unauthorized Product Create**: A non-admin user attempts to create a product.
2. **Role Escalation**: A user attempts to update their own role from 'customer' to 'admin'.
3. **Cross-User Order Reading**: User A attempts to list orders belonging to User B.
4. **Order Ownership Hijack**: User A creates an order with `userId` of User B.

### Integrity & Validation
5. **Negative Price Product**: Creating a product with `price: -100`.
6. **Massive Payload**: Attempting to write a 1MB string into a product name.
7. **Invalid Status Transition**: A customer attempting to mark an order as 'delivered'.
8. **Missing Required Fields**: Creating a product without a `name`.

### State & System
9. **Timestamp Spoofing**: Sending a client-side `createdAt` for a new order instead of using server time.
10. **ID Poisoning**: Injecting non-alphanumeric characters into a document ID.
11. **Shadow Field Injection**: Adding an `isVerified: true` field to a product which isn't in the schema.
12. **Recursive List Scrape**: Attempting to `list` all users without being an admin.

## 3. Test Runner Plan
We will implement `firestore.rules.test.ts` (conceptual) to ensure these are blocked.
