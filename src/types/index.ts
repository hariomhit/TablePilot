/**
 * TablePilot Core Domain & Multi-Tenant Types
 * Strict integer minor-unit (paise) conventions for all monetary amounts.
 */

export type AppExecutionMode = "demo" | "emulator" | "connected";

export type UserRole =
  | "platform_admin"
  | "owner"
  | "manager"
  | "chef"
  | "waiter"
  | "runner"
  | "cashier"
  | "guest";

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  emailVerified?: boolean;
  isPlatformAdmin?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  ownerUid: string;
  billingPlan: "starter" | "growth" | "autopilot_pro";
  billingStatus: "trialing" | "active" | "past_due" | "canceled";
  trialEndsAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface OrganizationMembership {
  id: string;
  orgId: string;
  uid: string;
  role: UserRole;
  displayName: string;
  email: string;
  assignedBranches?: string[];
  station?: KitchenStation;
  pinProvisioned?: boolean;
  isActive: boolean;
  createdAt: number;
}

export interface Restaurant {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  tagline?: string;
  cuisineTypes: string[];
  primaryCurrency: "INR";
  timezone: string;
  operatingHours: string;
  serviceModes: ("dine_in" | "takeaway" | "delivery")[];
  gstin?: string;
  fssaiNumber?: string;
  upiId?: string;
  upiPayeeName?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  taxConfig: {
    gstPercentage: number;
    serviceChargePercentage: number;
    displayInclusiveTaxes: boolean;
  };
  marginGuardThresholdPercent: number; // Default 35%
  isPublished: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Branch {
  id: string;
  restaurantId: string;
  orgId: string;
  name: string;
  code: string;
  address: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  phone: string;
  isActive: boolean;
  tableCount: number;
  createdAt: number;
}

export type TableStatus =
  | "available"
  | "occupied"
  | "bill_requested"
  | "reserved"
  | "cleaning";

export interface DiningTable {
  id: string;
  branchId: string;
  restaurantId: string;
  orgId: string;
  tableNumber: string;
  zone: string;
  capacity: number;
  currentStatus: TableStatus;
  token: string; // Revocable unguessable token
  isTokenActive: boolean;
  activeOrderId?: string;
  assistanceRequested?: boolean;
  billRequested?: boolean;
}

export type KitchenStation =
  | "tandoor"
  | "hot_line"
  | "grill"
  | "cold"
  | "dessert"
  | "beverage"
  | "oven"
  | "expo";

export type DietaryTag =
  | "veg"
  | "vegan"
  | "jain"
  | "gluten_free"
  | "eggless"
  | "non_veg";

export type AllergenTag =
  | "dairy"
  | "nuts"
  | "gluten"
  | "soy"
  | "shellfish"
  | "sesame"
  | "mustard";

export interface MenuVariant {
  id: string;
  name: string; // e.g., "Regular", "Large", "Half"
  pricePaise: number;
  isAvailable: boolean;
}

export interface ModifierOption {
  id: string;
  name: string;
  pricePaise: number;
  isAvailable: boolean;
}

export interface ModifierGroup {
  id: string;
  name: string; // e.g., "Spice Level", "Extra Toppings"
  required: boolean;
  maxSelections: number;
  options: ModifierOption[];
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  description?: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  pricePaise: number;
  imageUrl?: string;
  reelPosterUrl?: string;
  hasReelVideo?: boolean;
  assetSource: "original" | "licensed_stock" | "ai_generated_approved" | "ai_generated_pending";
  station: KitchenStation;
  prepMinutes: number;
  dietaryTags: DietaryTag[];
  allergens: AllergenTag[];
  allergenReviewed: boolean; // Must be true before publishing
  variants: MenuVariant[];
  modifierGroups: ModifierGroup[];
  isAvailable: boolean;
  isPublished: boolean;
  recipeId?: string;
  confirmedCostPaise?: number;
  tags?: string[]; // e.g. ["spicy", "chef-special", "rainy-day"]
  isHighProtein?: boolean;
  isChefSecret?: boolean;
}

export interface Ingredient {
  id: string;
  restaurantId: string;
  name: string;
  unit: "kg" | "g" | "l" | "ml" | "pcs";
  currentUnitCostPaise: number;
  previous30dAvgCostPaise: number | null; // null => Insufficient history
  costConfirmed: boolean;
  parLevelQty: number;
  currentStockQty: number;
  primarySupplierId?: string;
  updatedAt: number;
}

export interface RecipeIngredientLine {
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unit: "kg" | "g" | "l" | "ml" | "pcs";
  unitCostPaise: number;
  wastePercent: number;
  isAiEstimate: boolean;
}

export interface Recipe {
  id: string;
  restaurantId: string;
  menuItemId: string;
  menuItemName: string;
  yieldServings: number;
  lines: RecipeIngredientLine[];
  totalConfirmedCostPaise: number;
  isReviewed: boolean;
  updatedAt: number;
}

export interface Supplier {
  id: string;
  restaurantId: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  categories: string[];
  deliverySchedule: string;
  paymentTerms: string;
}

export interface InvoiceLineItem {
  id: string;
  rawDescription: string;
  matchedIngredientId?: string;
  matchedIngredientName?: string;
  quantity: number;
  unit: string;
  unitRatePaise: number;
  taxPaise: number;
  totalPaise: number;
  confidenceScore: number;
  previous30dAvgPaise: number | null;
  deltaPercent: number | null;
  isAnomaly: boolean;
}

export interface InvoiceRecord {
  id: string;
  restaurantId: string;
  supplierId: string;
  supplierName: string;
  invoiceNumber: string;
  invoiceDate: string;
  status: "pending_review" | "approved" | "duplicate_flagged" | "rejected";
  totalPaise: number;
  items: InvoiceLineItem[];
  isDemo: boolean;
  uploadedAt: number;
  reviewedByUid?: string;
  reviewedAt?: number;
}

export interface InventoryBatch {
  id: string;
  branchId: string;
  ingredientId: string;
  ingredientName: string;
  batchCode: string;
  quantity: number;
  unit: string;
  storageLocation: "walk_in_chiller" | "dry_store" | "freezer" | "prep_line";
  receivedAt: number;
  useByTimestamp: number;
  safetyStatus: "ok" | "review_required" | "expired";
}

export interface PurchaseOrder {
  id: string;
  branchId: string;
  supplierId: string;
  supplierName: string;
  status: "draft" | "approved" | "sent" | "received" | "cancelled";
  items: {
    ingredientId: string;
    ingredientName: string;
    suggestedQty: number;
    orderedQty: number;
    unit: string;
    estimatedUnitCostPaise: number;
  }[];
  estimatedTotalPaise: number;
  sourceReason: string;
  createdAt: number;
  approvedByUid?: string;
}

export type OrderTicketStatus =
  | "new"
  | "accepted"
  | "preparing"
  | "ready"
  | "out_for_table"
  | "served"
  | "cancelled";

export interface OrderItemModifier {
  name: string;
  pricePaise: number;
}

export interface OrderTicketItem {
  id: string;
  menuItemId: string;
  name: string;
  variantName?: string;
  quantity: number;
  unitPricePaise: number;
  modifiers: OrderItemModifier[];
  station: KitchenStation;
  notes?: string;
  allergens?: AllergenTag[];
  isCompleted?: boolean;
}

export interface KitchenTicket {
  id: string;
  orderId: string;
  orderNumber: string;
  tableNumber: string;
  tableToken: string;
  branchId: string;
  station: KitchenStation;
  status: OrderTicketStatus;
  items: OrderTicketItem[];
  createdAt: number;
  updatedAt: number;
  priority: "normal" | "urgent" | "rush";
}

export interface OrderQuote {
  quoteId: string;
  restaurantId: string;
  branchId: string;
  tableToken: string;
  items: OrderTicketItem[];
  subtotalPaise: number;
  discountPaise: number;
  gstPaise: number;
  serviceChargePaise: number;
  totalPaise: number;
  currency: "INR";
  issuedAt: number;
  expiresAt: number;
}

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "partially_paid"
  | "refunded"
  | "demo_settled";

export interface BillAllocation {
  id: string;
  label: string; // e.g., "Guest 1" or "Seat A"
  amountPaise: number;
  status: "pending" | "paid";
}

export interface Order {
  id: string;
  orderNumber: string;
  orderToken: string;
  idempotencyKey: string;
  restaurantId: string;
  branchId: string;
  tableId: string;
  tableNumber: string;
  tableToken: string;
  items: OrderTicketItem[];
  subtotalPaise: number;
  discountPaise: number;
  gstPaise: number;
  serviceChargePaise: number;
  totalPaise: number;
  status: OrderTicketStatus;
  paymentStatus: PaymentStatus;
  billAllocations?: BillAllocation[];
  whatsappOptIn?: boolean;
  guestPhone?: string;
  createdAt: number;
  updatedAt: number;
}

export interface LoyaltyAccount {
  id: string;
  restaurantId: string;
  phone: string;
  guestName?: string;
  stampsCount: number; // 0 to 5
  totalVisits: number;
  lastQualifyingVisitAt?: number;
  availableRewards: {
    id: string;
    title: string;
    code: string;
    discountPaise: number;
    redeemed: boolean;
    expiresAt: number;
  }[];
  scratchCardsAvailable: number;
}

export interface DishPass {
  id: string;
  restaurantId: string;
  title: string;
  dishName: string;
  totalCredits: number;
  remainingCredits: number;
  pricePaise: number;
  expiresAt: number;
  resaleEnabled: false; // Explicitly disabled per spec
}

export interface ActionCenterItem {
  id: string;
  category:
    | "invoice_review"
    | "margin_alert"
    | "draft_po"
    | "expiry_review"
    | "kitchen_delay"
    | "vip_arrival";
  title: string;
  reason: string;
  sourceData: string;
  uncertainty: string;
  impact: string;
  severity: "info" | "warning" | "critical";
  status: "pending" | "approved" | "dismissed";
  targetHref: string;
  createdAt: number;
}

export interface MetricSummary {
  todaySalesPaise: number;
  activeOrdersCount: number;
  averageBillPaise: number;
  activeTablesCount: number;
  totalTablesCount: number;
  refundsTodayPaise: number;
  estimatedContributionMarginPercent: number;
  lowStockItemsCount: number;
  pendingActionsCount: number;
}

export interface AuditLogEntry {
  id: string;
  orgId: string;
  actorUid: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId: string;
  details: Record<string, unknown>;
  timestamp: number;
}

export type TableServiceAlertType =
  | "need_water"
  | "extra_cutlery"
  | "call_server"
  | "high_five_chef"
  | "payment_done";

export interface TableServiceAlert {
  id: string;
  tableNumber: string;
  tableToken: string;
  type: TableServiceAlertType;
  message: string;
  amountPaise?: number;
  timestamp: number;
  acknowledged: boolean;
}
