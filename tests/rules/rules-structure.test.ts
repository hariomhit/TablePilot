import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { hasPermission, isManagementRole } from "@/lib/permissions/roles";

describe("Security Rules & RBAC Verification", () => {
  const rulesPath = path.resolve(process.cwd(), "firestore.rules");
  const storageRulesPath = path.resolve(process.cwd(), "storage.rules");
  const rulesContent = fs.readFileSync(rulesPath, "utf-8");
  const storageRulesContent = fs.readFileSync(storageRulesPath, "utf-8");

  it("enforces global deny-by-default in Firestore and Storage rules", () => {
    expect(rulesContent).toContain("match /{document=**}");
    expect(rulesContent).toContain("allow read, write: if false;");
    expect(storageRulesContent).toContain("match /{allPaths=**}");
    expect(storageRulesContent).toContain("allow read, write: if false;");
  });

  it("does not allow unguarded broad read/write access", () => {
    expect(rulesContent).not.toMatch(/allow\s+read\s*,\s*write\s*:\s*if\s+true/);
    expect(storageRulesContent).not.toMatch(/allow\s+read\s*,\s*write\s*:\s*if\s+true/);
  });

  it("locks private invoices, payments, refunds, quotes, and platformAdmin from client writes", () => {
    expect(rulesContent).toContain("match /invoices/{invoiceId}");
    expect(rulesContent).toContain("match /payments/{paymentId}");
    expect(rulesContent).toContain("match /refunds/{refundId}");
    expect(rulesContent).toContain("match /quotes/{quoteId}");
    expect(rulesContent).toContain("match /platformAdmin/{adminDoc}");
    expect(rulesContent).toContain(
      "hasAny(['subtotalPaise', 'gstPaise', 'serviceChargePaise', 'discountPaise', 'totalPaise', 'paymentStatus', 'idempotencyKey'])"
    );
  });

  it("enforces role permissions accurately across staff roles", () => {
    expect(hasPermission("owner", "manage_billing")).toBe(true);
    expect(hasPermission("chef", "access_kds")).toBe(true);
    expect(hasPermission("chef", "process_refunds")).toBe(false);
    expect(hasPermission("waiter", "take_table_orders")).toBe(true);
    expect(hasPermission("waiter", "manage_menu")).toBe(false);
    expect(hasPermission("cashier", "process_refunds")).toBe(true);
    expect(hasPermission("guest", "access_kds")).toBe(false);
    expect(isManagementRole("manager")).toBe(true);
    expect(isManagementRole("waiter")).toBe(false);
  });
});
