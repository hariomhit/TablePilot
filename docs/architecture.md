# TablePilot System Architecture Specification

## 1. Multi-Tenant Firestore Hierarchy

TablePilot enforces explicit tenant boundaries scoped by Organization and Restaurant:

```
/users/{uid}
/organizations/{orgId}
/organizations/{orgId}/members/{uid}
/organizations/{orgId}/restaurants/{restaurantId}
    /categories/{categoryId}
    /menuItems/{itemId}
    /recipes/{recipeId}
    /ingredients/{ingredientId}
    /suppliers/{supplierId}
    /invoices/{invoiceId}
    /costObservations/{obsId}
    /loyaltyAccounts/{accountId}
    /auditLogs/{logId}
    /branches/{branchId}
        /tables/{tableId}
        /inventoryBatches/{batchId}
        /purchaseOrders/{poId}
        /orders/{orderId}
        /kdsTickets/{ticketId}
        /payments/{paymentId}

/publicRestaurants/{slug}
/publicRestaurants/{slug}/menuItems/{id}
```

### Projections vs Private Records
Customer QR dining interfaces read solely from `/publicRestaurants/{slug}` and restricted order sessions. Sensitive invoices, recipes, cost calculations, and supplier contacts are never projected into public collections.

## 2. Authorization Matrix
Roles:
- `owner`: Full organization governance, financial approvals, team permissions, audit logs.
- `manager`: Restaurant operations, staff scheduling, menu updates, invoice review, refunds.
- `chef`: KDS ticket status transitions, recipe viewing, inventory consumption.
- `waiter`: Table order dispatch, guest assistance, billing requests.
- `runner`: KDS collection and table delivery confirmation.
- `cashier`: Bill generation, payment reconciliation, split payments.
- `guest`: Read public menus, submit signed order quotes via server Cloud Functions.

## 3. Financial Integrity & Money Conventions
- Standard unit: **Paise (Integer Minor Units)**.
- Floating-point numbers are prohibited in arithmetic calculations.
- Tax calculation uses explicit `Math.round((netPaise * gstRate) / 100)`.
- Line item totals are derived via integer multiplication.

## 4. External Service Adapters
External integrations (AI, Payments, Messaging) are abstracted through standardized adapters reporting honest operational statuses:
- `configured`: Connected with valid live credentials.
- `demo_only`: Safe local mock behavior.
- `requires_credentials`: Explicitly warns about missing keys.
- `unavailable`: Gracefully reports outages without crashing.
