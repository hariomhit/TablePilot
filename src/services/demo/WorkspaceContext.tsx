"use client";

import React, { createContext, useContext, useState } from "react";
import {
  ActionCenterItem,
  AuditLogEntry,
  Branch,
  DiningTable,
  DishPass,
  Ingredient,
  InventoryBatch,
  InvoiceRecord,
  KitchenStation,
  KitchenTicket,
  LoyaltyAccount,
  MenuCategory,
  MenuItem,
  Order,
  OrderQuote,
  OrderTicketItem,
  OrderTicketStatus,
  Organization,
  OrganizationMembership,
  PurchaseOrder,
  Recipe,
  Restaurant,
  Supplier,
} from "@/types";
import {
  DEMO_ACTION_CENTER,
  DEMO_AUDIT_LOGS,
  DEMO_BATCHES,
  DEMO_BRANCHES,
  DEMO_CATEGORIES,
  DEMO_DISH_PASSES,
  DEMO_INGREDIENTS,
  DEMO_INVOICES,
  DEMO_KDS_TICKETS,
  DEMO_LOYALTY_ACCOUNT,
  DEMO_MENU_ITEMS,
  DEMO_ORDERS,
  DEMO_ORG,
  DEMO_PURCHASE_ORDERS,
  DEMO_RECIPES,
  DEMO_RESTAURANT,
  DEMO_STAFF,
  DEMO_SUPPLIERS,
  DEMO_TABLES,
} from "./initialData";
import { calculateOrderQuote } from "@/lib/engines/quoteEngine";
import { canAwardQualifyingVisitStamp, redeemRewardSingleUse } from "@/lib/engines/loyaltyEngine";

export interface CartItem {
  id: string;
  menuItem: MenuItem;
  variantName?: string;
  unitPricePaise: number;
  quantity: number;
  modifiers: { name: string; pricePaise: number }[];
  notes?: string;
}

interface WorkspaceContextValue {
  organization: Organization;
  restaurant: Restaurant;
  branches: Branch[];
  activeBranchId: string;
  setActiveBranchId: (id: string) => void;
  tables: DiningTable[];
  categories: MenuCategory[];
  menuItems: MenuItem[];
  ingredients: Ingredient[];
  recipes: Recipe[];
  suppliers: Supplier[];
  invoices: InvoiceRecord[];
  batches: InventoryBatch[];
  purchaseOrders: PurchaseOrder[];
  orders: Order[];
  kdsTickets: KitchenTicket[];
  staff: OrganizationMembership[];
  actionCenter: ActionCenterItem[];
  loyaltyAccount: LoyaltyAccount;
  dishPasses: DishPass[];
  auditLogs: AuditLogEntry[];

  // Guest Cart & Table Session
  activeTableToken: string;
  setActiveTableToken: (token: string) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  currentQuote: OrderQuote | null;
  generateCartQuote: (discountPaise?: number) => OrderQuote;

  // Operational Actions
  placeGuestOrder: (params: {
    idempotencyKey: string;
    whatsappOptIn?: boolean;
    guestPhone?: string;
    discountPaise?: number;
  }) => Order;
  transitionKdsTicket: (ticketId: string, status: OrderTicketStatus) => void;
  toggleTableToken: (tableId: string) => void;
  regenerateTableToken: (tableId: string) => void;
  addTable: (table: Omit<DiningTable, "id" | "token" | "isTokenActive">) => void;
  toggleMenuItemAvailability: (itemId: string) => void;
  updateMenuItemPrice: (itemId: string, newPricePaise: number) => void;
  approveMenuItemAllergens: (itemId: string) => void;
  addMenuItem: (item: Omit<MenuItem, "id">) => void;
  approveInvoice: (invoiceId: string) => void;
  approvePurchaseOrder: (poId: string) => void;
  resolveActionCenterItem: (actionId: string, decision: "approved" | "dismissed") => void;
  settleOrderPayment: (orderId: string, methodLabel: string) => void;
  refundOrder: (orderId: string, reason: string) => void;
  requestTableAssistance: (tableToken: string, type: "assistance" | "bill") => void;
  clearTableRequest: (tableId: string, type: "assistance" | "bill") => void;
  redeemLoyaltyReward: (rewardId: string) => { success: boolean; message: string };
  scratchLoyaltyCard: () => { success: boolean; rewardTitle?: string };
  updateRestaurantSettings: (patch: Partial<Restaurant>) => void;
  recordAudit: (action: string, resourceType: string, resourceId: string, details: Record<string, unknown>) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [organization] = useState<Organization>(DEMO_ORG);
  const [restaurant, setRestaurant] = useState<Restaurant>(DEMO_RESTAURANT);
  const [branches] = useState<Branch[]>(DEMO_BRANCHES);
  const [activeBranchId, setActiveBranchId] = useState<string>(DEMO_BRANCHES[0].id);
  const [tables, setTables] = useState<DiningTable[]>(DEMO_TABLES);
  const [categories] = useState<MenuCategory[]>(DEMO_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEMO_MENU_ITEMS);
  const [ingredients, setIngredients] = useState<Ingredient[]>(DEMO_INGREDIENTS);
  const [recipes] = useState<Recipe[]>(DEMO_RECIPES);
  const [suppliers] = useState<Supplier[]>(DEMO_SUPPLIERS);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(DEMO_INVOICES);
  const [batches] = useState<InventoryBatch[]>(DEMO_BATCHES);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(DEMO_PURCHASE_ORDERS);
  const [orders, setOrders] = useState<Order[]>(DEMO_ORDERS);
  const [kdsTickets, setKdsTickets] = useState<KitchenTicket[]>(DEMO_KDS_TICKETS);
  const [staff] = useState<OrganizationMembership[]>(DEMO_STAFF);
  const [actionCenter, setActionCenter] = useState<ActionCenterItem[]>(DEMO_ACTION_CENTER);
  const [loyaltyAccount, setLoyaltyAccount] = useState<LoyaltyAccount>(DEMO_LOYALTY_ACCOUNT);
  const [dishPasses] = useState<DishPass[]>(DEMO_DISH_PASSES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(DEMO_AUDIT_LOGS);

  const [activeTableToken, setActiveTableToken] = useState<string>("demo-table-04");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentQuote, setCurrentQuote] = useState<OrderQuote | null>(null);

  const recordAudit = (
    action: string,
    resourceType: string,
    resourceId: string,
    details: Record<string, unknown>
  ) => {
    setAuditLogs((prev) => [
      {
        id: `aud_${Date.now()}`,
        orgId: organization.id,
        actorUid: "demo_owner_01",
        actorName: "Ananya Rao (Demo)",
        action,
        resourceType,
        resourceId,
        details,
        timestamp: Date.now(),
      },
      ...prev,
    ]);
  };

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) =>
          c.menuItem.id === item.menuItem.id &&
          c.variantName === item.variantName &&
          JSON.stringify(c.modifiers) === JSON.stringify(item.modifiers) &&
          c.notes === item.notes
      );
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id ? { ...c, quantity: c.quantity + item.quantity } : c
        );
      }
      return [...prev, item];
    });
    setCurrentQuote(null);
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.id === cartItemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
    setCurrentQuote(null);
  };

  const clearCart = () => {
    setCart([]);
    setCurrentQuote(null);
  };

  const generateCartQuote = (discountPaise: number = 0): OrderQuote => {
    const items: OrderTicketItem[] = cart.map((c) => ({
      id: c.id,
      menuItemId: c.menuItem.id,
      name: c.menuItem.name,
      variantName: c.variantName,
      quantity: c.quantity,
      unitPricePaise: c.unitPricePaise,
      modifiers: c.modifiers,
      station: c.menuItem.station,
      notes: c.notes,
      allergens: c.menuItem.allergens,
    }));

    const quote = calculateOrderQuote({
      restaurantId: restaurant.id,
      branchId: activeBranchId,
      tableToken: activeTableToken,
      items,
      gstRatePercent: restaurant.taxConfig.gstPercentage,
      serviceChargePercent: restaurant.taxConfig.serviceChargePercentage,
      discountPaise,
    });
    setCurrentQuote(quote);
    return quote;
  };

  const placeGuestOrder = (params: {
    idempotencyKey: string;
    whatsappOptIn?: boolean;
    guestPhone?: string;
    discountPaise?: number;
  }): Order => {
    // Idempotency guard
    const duplicate = orders.find((o) => o.idempotencyKey === params.idempotencyKey);
    if (duplicate) return duplicate;

    const quote = currentQuote || generateCartQuote(params.discountPaise || 0);
    const matchedTable =
      tables.find((t) => t.token === activeTableToken) || tables[1];
    const now = Date.now();
    const orderNum = `TP-${1043 + orders.length}`;
    const orderId = `ord_${now}`;
    const orderToken = `tok_${now}_${Math.random().toString(36).slice(2, 7)}`;

    const newOrder: Order = {
      id: orderId,
      orderNumber: orderNum,
      orderToken,
      idempotencyKey: params.idempotencyKey,
      restaurantId: restaurant.id,
      branchId: matchedTable.branchId,
      tableId: matchedTable.id,
      tableNumber: matchedTable.tableNumber,
      tableToken: matchedTable.token,
      items: quote.items,
      subtotalPaise: quote.subtotalPaise,
      discountPaise: quote.discountPaise,
      gstPaise: quote.gstPaise,
      serviceChargePaise: quote.serviceChargePaise,
      totalPaise: quote.totalPaise,
      status: "new",
      paymentStatus: "demo_settled",
      whatsappOptIn: params.whatsappOptIn,
      guestPhone: params.guestPhone,
      createdAt: now,
      updatedAt: now,
    };

    // Split into station KDS tickets
    const byStation = new Map<KitchenStation, OrderTicketItem[]>();
    for (const item of quote.items) {
      const list = byStation.get(item.station) || [];
      list.push(item);
      byStation.set(item.station, list);
    }

    const newTickets: KitchenTicket[] = Array.from(byStation.entries()).map(
      ([station, items]) => ({
        id: `kds_${now}_${station}`,
        orderId,
        orderNumber: orderNum,
        tableNumber: matchedTable.tableNumber,
        tableToken: matchedTable.token,
        branchId: matchedTable.branchId,
        station,
        status: "new",
        items,
        priority: "normal",
        createdAt: now,
        updatedAt: now,
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    setKdsTickets((prev) => [...newTickets, ...prev]);
    setTables((prev) =>
      prev.map((t) =>
        t.id === matchedTable.id
          ? { ...t, currentStatus: "occupied", activeOrderId: orderId }
          : t
      )
    );

    // Award stamp if eligible
    const stampCheck = canAwardQualifyingVisitStamp(
      loyaltyAccount,
      newOrder.totalPaise
    );
    if (stampCheck.eligible) {
      setLoyaltyAccount((prev) => {
        const nextStamps = (prev.stampsCount + 1) % 6;
        const earnedReward = nextStamps === 5;
        return {
          ...prev,
          stampsCount: nextStamps,
          totalVisits: prev.totalVisits + 1,
          lastQualifyingVisitAt: now,
          availableRewards: earnedReward
            ? [
                {
                  id: `rw_${now}`,
                  title: "5-Visit Complimentary Chef Dessert",
                  code: `TP-5V-${Math.floor(1000 + Math.random() * 9000)}`,
                  discountPaise: 29000,
                  redeemed: false,
                  expiresAt: now + 30 * 24 * 60 * 60 * 1000,
                },
                ...prev.availableRewards,
              ]
            : prev.availableRewards,
        };
      });
    }

    clearCart();
    recordAudit("GUEST_ORDER_PLACED", "order", orderId, {
      tableNumber: matchedTable.tableNumber,
      totalPaise: newOrder.totalPaise,
      stations: newTickets.map((t) => t.station),
    });

    return newOrder;
  };

  const transitionKdsTicket = (ticketId: string, status: OrderTicketStatus) => {
    const now = Date.now();
    let targetOrderId = "";
    setKdsTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          targetOrderId = t.orderId;
          return { ...t, status, updatedAt: now };
        }
        return t;
      })
    );

    if (targetOrderId) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === targetOrderId ? { ...o, status, updatedAt: now } : o
        )
      );
      recordAudit("KDS_STATUS_TRANSITION", "kdsTicket", ticketId, {
        status,
        orderId: targetOrderId,
      });
    }
  };

  const toggleTableToken = (tableId: string) => {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId ? { ...t, isTokenActive: !t.isTokenActive } : t
      )
    );
    recordAudit("TABLE_TOKEN_TOGGLED", "table", tableId, {});
  };

  const regenerateTableToken = (tableId: string) => {
    const newToken = `tp-${Math.random().toString(36).slice(2, 10)}`;
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId ? { ...t, token: newToken, isTokenActive: true } : t
      )
    );
    recordAudit("TABLE_TOKEN_REGENERATED", "table", tableId, { newToken });
  };

  const addTable = (
    table: Omit<DiningTable, "id" | "token" | "isTokenActive">
  ) => {
    const id = `tbl_${Date.now()}`;
    const token = `tp-${Math.random().toString(36).slice(2, 10)}`;
    setTables((prev) => [
      ...prev,
      { ...table, id, token, isTokenActive: true },
    ]);
    recordAudit("TABLE_CREATED", "table", id, { tableNumber: table.tableNumber });
  };

  const toggleMenuItemAvailability = (itemId: string) => {
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === itemId ? { ...m, isAvailable: !m.isAvailable } : m
      )
    );
  };

  const updateMenuItemPrice = (itemId: string, newPricePaise: number) => {
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === itemId ? { ...m, pricePaise: newPricePaise } : m
      )
    );
    recordAudit("MENU_PRICE_UPDATED", "menuItem", itemId, { newPricePaise });
  };

  const approveMenuItemAllergens = (itemId: string) => {
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === itemId ? { ...m, allergenReviewed: true, isPublished: true } : m
      )
    );
    recordAudit("MENU_ALLERGEN_APPROVED", "menuItem", itemId, {});
  };

  const addMenuItem = (item: Omit<MenuItem, "id">) => {
    const id = `item_${Date.now()}`;
    setMenuItems((prev) => [...prev, { ...item, id }]);
    recordAudit("MENU_ITEM_ADDED", "menuItem", id, { name: item.name });
  };

  const approveInvoice = (invoiceId: string) => {
    const now = Date.now();
    const target = invoices.find((i) => i.id === invoiceId);
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, status: "approved", reviewedAt: now, reviewedByUid: "demo_owner_01" }
          : inv
      )
    );

    if (target) {
      // Update matched ingredients' confirmed costs
      setIngredients((prev) =>
        prev.map((ing) => {
          const line = target.items.find((l) => l.matchedIngredientId === ing.id);
          if (!line) return ing;
          return {
            ...ing,
            currentUnitCostPaise: line.unitRatePaise,
            costConfirmed: true,
            updatedAt: now,
          };
        })
      );
      recordAudit("INVOICE_OCR_APPROVED", "invoice", invoiceId, {
        invoiceNumber: target.invoiceNumber,
      });
    }
  };

  const approvePurchaseOrder = (poId: string) => {
    setPurchaseOrders((prev) =>
      prev.map((po) =>
        po.id === poId
          ? { ...po, status: "approved", approvedByUid: "demo_owner_01" }
          : po
      )
    );
    recordAudit("PURCHASE_ORDER_APPROVED", "purchaseOrder", poId, {});
  };

  const resolveActionCenterItem = (
    actionId: string,
    decision: "approved" | "dismissed"
  ) => {
    setActionCenter((prev) =>
      prev.map((a) => (a.id === actionId ? { ...a, status: decision } : a))
    );
    recordAudit("ACTION_CENTER_DECISION", "actionCenter", actionId, {
      decision,
    });
  };

  const settleOrderPayment = (orderId: string, methodLabel: string) => {
    const now = Date.now();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, paymentStatus: "demo_settled", updatedAt: now }
          : o
      )
    );
    recordAudit("CASHIER_PAYMENT_SETTLED", "order", orderId, { methodLabel });
  };

  const refundOrder = (orderId: string, reason: string) => {
    const now = Date.now();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, paymentStatus: "refunded", status: "cancelled", updatedAt: now }
          : o
      )
    );
    recordAudit("AUTHORIZED_REFUND_ISSUED", "order", orderId, { reason });
  };

  const requestTableAssistance = (
    tableToken: string,
    type: "assistance" | "bill"
  ) => {
    setTables((prev) =>
      prev.map((t) =>
        t.token === tableToken
          ? {
              ...t,
              assistanceRequested:
                type === "assistance" ? true : t.assistanceRequested,
              billRequested: type === "bill" ? true : t.billRequested,
              currentStatus:
                type === "bill" ? "bill_requested" : t.currentStatus,
            }
          : t
      )
    );
  };

  const clearTableRequest = (tableId: string, type: "assistance" | "bill") => {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? {
              ...t,
              assistanceRequested:
                type === "assistance" ? false : t.assistanceRequested,
              billRequested: type === "bill" ? false : t.billRequested,
            }
          : t
      )
    );
  };

  const redeemLoyaltyReward = (rewardId: string) => {
    const res = redeemRewardSingleUse(loyaltyAccount, rewardId);
    if (res.success) {
      setLoyaltyAccount(res.updatedAccount);
      recordAudit("LOYALTY_REWARD_REDEEMED", "reward", rewardId, {});
    }
    return { success: res.success, message: res.message };
  };

  const scratchLoyaltyCard = () => {
    if (loyaltyAccount.scratchCardsAvailable <= 0) {
      return { success: false };
    }
    const now = Date.now();
    const rewardTitle = "₹100 Off Next Wood-Fired Plate";
    setLoyaltyAccount((prev) => ({
      ...prev,
      scratchCardsAvailable: prev.scratchCardsAvailable - 1,
      availableRewards: [
        {
          id: `rw_scr_${now}`,
          title: rewardTitle,
          code: `TP-SCR-${Math.floor(1000 + Math.random() * 9000)}`,
          discountPaise: 10000,
          redeemed: false,
          expiresAt: now + 14 * 24 * 60 * 60 * 1000,
        },
        ...prev.availableRewards,
      ],
    }));
    recordAudit("SCRATCH_CARD_REVEALED", "loyaltyAccount", loyaltyAccount.id, {
      rewardTitle,
    });
    return { success: true, rewardTitle };
  };

  const updateRestaurantSettings = (patch: Partial<Restaurant>) => {
    setRestaurant((prev) => ({ ...prev, ...patch, updatedAt: Date.now() }));
    recordAudit("RESTAURANT_SETTINGS_UPDATED", "restaurant", restaurant.id, patch);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        organization,
        restaurant,
        branches,
        activeBranchId,
        setActiveBranchId,
        tables,
        categories,
        menuItems,
        ingredients,
        recipes,
        suppliers,
        invoices,
        batches,
        purchaseOrders,
        orders,
        kdsTickets,
        staff,
        actionCenter,
        loyaltyAccount,
        dishPasses,
        auditLogs,
        activeTableToken,
        setActiveTableToken,
        cart,
        addToCart,
        updateCartQuantity,
        clearCart,
        currentQuote,
        generateCartQuote,
        placeGuestOrder,
        transitionKdsTicket,
        toggleTableToken,
        regenerateTableToken,
        addTable,
        toggleMenuItemAvailability,
        updateMenuItemPrice,
        approveMenuItemAllergens,
        addMenuItem,
        approveInvoice,
        approvePurchaseOrder,
        resolveActionCenterItem,
        settleOrderPayment,
        refundOrder,
        requestTableAssistance,
        clearTableRequest,
        redeemLoyaltyReward,
        scratchLoyaltyCard,
        updateRestaurantSettings,
        recordAudit,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}
