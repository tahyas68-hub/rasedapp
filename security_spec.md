# Security Specification

## Data Invariants
- A user can only access their own dashboard if they have the correct role.
- Merchants can only create orders, but cannot delete them.
- Only Admins can modify branch information.
- Orders must have a valid amount and customer details.

## The Dirty Dozen Payloads
1. Create a user with `role: 'admin'` without being an admin.
2. Update another user's profile.
3. Delete an order as a Merchant.
4. Inject a massive string into `Order.customer`.
5. Access the `/users` collection without being signed in.
6. Create an order with a negative amount.
7. Update `createdAt` field on an Order.
8. Access another branch's data.
9. Delete a branch as a non-admin.
10. Spoof `updatedAt` with a future date.
11. Read full user details (PII) of all users as a regular employee.
12. Modify `is_active` status of an admin account.

## Test Runner (firestore.rules.test.ts placeholder)
(I will implement tests if environment allows, but for now I will focus on the rules)
