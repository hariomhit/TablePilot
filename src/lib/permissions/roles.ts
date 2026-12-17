import { UserRole } from "@/types";

export type Permission =
  | "view_analytics"
  | "manage_billing"
  | "manage_organization"
  | "manage_restaurants"
  | "manage_branches"
  | "manage_staff"
  | "manage_menu"
  | "view_menu"
  | "manage_recipes"
  | "manage_inventory"
  | "approve_purchase_orders"
  | "upload_invoices"
  | "access_kds"
  | "update_kds_status"
  | "take_table_orders"
  | "manage_cashier"
  | "process_refunds"
  | "view_audit_logs";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  platform_admin: [
    "view_analytics",
    "manage_billing",
    "manage_organization",
    "manage_restaurants",
    "manage_branches",
    "manage_staff",
    "manage_menu",
    "view_menu",
    "manage_recipes",
    "manage_inventory",
    "approve_purchase_orders",
    "upload_invoices",
    "access_kds",
    "update_kds_status",
    "take_table_orders",
    "manage_cashier",
    "process_refunds",
    "view_audit_logs",
  ],
  owner: [
    "view_analytics",
    "manage_billing",
    "manage_organization",
    "manage_restaurants",
    "manage_branches",
    "manage_staff",
    "manage_menu",
    "view_menu",
    "manage_recipes",
    "manage_inventory",
    "approve_purchase_orders",
    "upload_invoices",
    "access_kds",
    "update_kds_status",
    "take_table_orders",
    "manage_cashier",
    "process_refunds",
    "view_audit_logs",
  ],
  manager: [
    "view_analytics",
    "manage_restaurants",
    "manage_branches",
    "manage_staff",
    "manage_menu",
    "view_menu",
    "manage_recipes",
    "manage_inventory",
    "upload_invoices",
    "access_kds",
    "update_kds_status",
    "take_table_orders",
    "manage_cashier",
    "process_refunds",
  ],
  chef: [
    "view_menu",
    "access_kds",
    "update_kds_status",
    "manage_inventory",
  ],
  waiter: [
    "view_menu",
    "take_table_orders",
  ],
  runner: [
    "view_menu",
    "access_kds",
  ],
  cashier: [
    "view_menu",
    "take_table_orders",
    "manage_cashier",
    "process_refunds",
  ],
  guest: [
    "view_menu",
  ],
};

/**
 * Checks whether a given role holds the requested permission.
 */
export function hasPermission(role: UserRole, permission: Permission): boolean {
  const allowed = ROLE_PERMISSIONS[role] || [];
  return allowed.includes(permission);
}

/**
 * Verifies if a role has management access to owner-level operations.
 */
export function isManagementRole(role: UserRole): boolean {
  return role === "owner" || role === "manager" || role === "platform_admin";
}
