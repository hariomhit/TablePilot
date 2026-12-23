"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { validateClientEnv } from "@/lib/firebase/config";
import {
  acknowledgeLiveAlertInFirestore,
  bootstrapOrLoadOwnerWorkspace,
  createLiveGuestOrderInFirestore,
  loadPublicRestaurantFromFirestore,
  saveOwnerMenuItem,
  saveOwnerMenuItemsBulk,
  saveOwnerRestaurantSettings,
  saveOwnerTable,
  sendLiveTableAlertToFirestore,
  subscribeLiveOrderFromFirestore,
  subscribeLiveTableCartFromFirestore,
  subscribeOwnerLiveAlertsFromFirestore,
  subscribeOwnerLiveOrdersFromFirestore,
  updateLiveOrderStageInFirestore,
  writeLiveTableCartToFirestore,
} from "@/services/firebase/liveSync";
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
  TableServiceAlert,
  TableServiceAlertType,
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
import { resolveFoodPhotoUrl } from "@/lib/engines/searchSuggestions";
import {
  canAwardQualifyingVisitStamp,
  redeemRewardSingleUse,
} from "@/lib/engines/loyaltyEngine";

export interface CartItem {
  id: string;
  menuItem: MenuItem;
  variantName?: string;
  unitPricePaise: number;
  quantity: number;
  modifiers: { name: string; pricePaise: number }[];
  notes?: string;
}

const SYNC_CHANNEL_NAME = "tablepilot_live_sync_v1";
const SYNC_STORAGE_KEY = "tablepilot_sync_snapshot_v1";

interface SyncPayload {
  senderId: string;
  orders?: Order[];
  kdsTickets?: KitchenTicket[];
  tableAlerts?: TableServiceAlert[];
  tableCarts?: Record<string, CartItem[]>;
  restaurant?: Restaurant;
  loyaltyAccount?: LoyaltyAccount;
  categories?: MenuCategory[];
  menuItems?: MenuItem[];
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
  tableAlerts: TableServiceAlert[];
  isFirebaseLiveSynced: boolean;
  loadGuestVenueBySlug: (slug: string) => Promise<void>;
  trackGuestOrderToken: (slug: string, orderToken: string) => () => void;

  // Guest Cart & Table Session (Synced per table)
  activeTableToken: string;
  setActiveTableToken: (token: string) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  addCustomCartItem: (
    name: string,
    notes?: string,
    pricePaise?: number,
    station?: KitchenStation,
    categoryId?: string,
    imageUrl?: string,
    description?: string
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  currentQuote: OrderQuote | null;
  scratchDiscountPaise: number;
  setScratchDiscountPaise: (paise: number) => void;
  generateCartQuote: (discountPaise?: number) => OrderQuote;

  // Operational Actions
  placeGuestOrder: (params: {
    idempotencyKey: string;
    whatsappOptIn?: boolean;
    guestPhone?: string;
    discountPaise?: number;
    paymentMethodLabel?: string;
  }) => Order;
  transitionKdsTicket: (ticketId: string, status: OrderTicketStatus) => void;
  transitionOrderStage: (orderId: string, status: OrderTicketStatus) => void;
  sendTableServiceAlert: (
    tableToken: string,
    type: TableServiceAlertType,
    customMessage?: string,
    amountPaise?: number
  ) => TableServiceAlert;
  acknowledgeTableAlert: (alertId: string) => void;
  grantNextVisitCashback: (amountPaise: number, orderNumber: string) => void;
  toggleTableToken: (tableId: string) => void;
  regenerateTableToken: (tableId: string) => void;
  addTable: (table: Omit<DiningTable, "id" | "token" | "isTokenActive">) => void;
  toggleMenuItemAvailability: (itemId: string) => void;
  updateMenuItemPrice: (itemId: string, newPricePaise: number) => void;
  approveMenuItemAllergens: (itemId: string) => void;
  addMenuItem: (item: Omit<MenuItem, "id">) => void;
  addMenuItemsBulk: (items: Omit<MenuItem, "id">[]) => MenuItem[];
  addCategory: (name: string, description?: string) => MenuCategory;
  publishAllMenuItems: () => number;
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
  recordAudit: (
    action: string,
    resourceType: string,
    resourceId: string,
    details: Record<string, unknown>
  ) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { session } = useAuth();
  const envInfo = validateClientEnv();
  const isConnectedMode = envInfo.isConnectedMode;

  const tabIdRef = useRef<string>(
    `tab_${Math.random().toString(36).slice(2, 9)}`
  );
  const channelRef = useRef<BroadcastChannel | null>(null);
  const loadedGuestSlugRef = useRef<string | null>(null);

  const [organization, setOrganization] = useState<Organization>(DEMO_ORG);
  const [restaurant, setRestaurant] = useState<Restaurant>(DEMO_RESTAURANT);
  const [branches, setBranches] = useState<Branch[]>(DEMO_BRANCHES);
  const [activeBranchId, setActiveBranchId] = useState<string>(DEMO_BRANCHES[0].id);
  const [tables, setTables] = useState<DiningTable[]>(DEMO_TABLES);
  const [categories, setCategories] = useState<MenuCategory[]>(DEMO_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEMO_MENU_ITEMS);
  const [ingredients, setIngredients] = useState<Ingredient[]>(DEMO_INGREDIENTS);
  const [recipes] = useState<Recipe[]>(DEMO_RECIPES);
  const [suppliers] = useState<Supplier[]>(DEMO_SUPPLIERS);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(DEMO_INVOICES);
  const [batches] = useState<InventoryBatch[]>(DEMO_BATCHES);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(
    DEMO_PURCHASE_ORDERS
  );
  const [orders, setOrders] = useState<Order[]>(DEMO_ORDERS);
  const [kdsTickets, setKdsTickets] = useState<KitchenTicket[]>(DEMO_KDS_TICKETS);
  const [staff] = useState<OrganizationMembership[]>(DEMO_STAFF);
  const [actionCenter, setActionCenter] = useState<ActionCenterItem[]>(
    DEMO_ACTION_CENTER
  );
  const [loyaltyAccount, setLoyaltyAccount] =
    useState<LoyaltyAccount>(DEMO_LOYALTY_ACCOUNT);
  const [dishPasses] = useState<DishPass[]>(DEMO_DISH_PASSES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(DEMO_AUDIT_LOGS);
  const [tableAlerts, setTableAlerts] = useState<TableServiceAlert[]>([]);
  const [isFirebaseLiveSynced, setIsFirebaseLiveSynced] = useState<boolean>(false);

  const [activeTableToken, setActiveTableToken] = useState<string>("demo-table-04");
  const [tableCarts, setTableCarts] = useState<Record<string, CartItem[]>>({});
  const [currentQuote, setCurrentQuote] = useState<OrderQuote | null>(null);
  const [scratchDiscountPaise, setScratchDiscountPaise] = useState<number>(0);

  const cart = tableCarts[activeTableToken] || [];

  // Hydrate shared multi-tab state on mount & subscribe to BroadcastChannel
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SYNC_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SyncPayload;
        if (parsed.orders) setOrders(parsed.orders);
        if (parsed.kdsTickets) setKdsTickets(parsed.kdsTickets);
        if (parsed.tableAlerts) setTableAlerts(parsed.tableAlerts);
        if (parsed.tableCarts) setTableCarts(parsed.tableCarts);
        if (parsed.restaurant) setRestaurant(parsed.restaurant);
        if (parsed.loyaltyAccount) setLoyaltyAccount(parsed.loyaltyAccount);
        if (parsed.categories) setCategories(parsed.categories);
        if (parsed.menuItems) setMenuItems(parsed.menuItems);
      }
    } catch {
      // ignore localStorage hydration error
    }

    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (event: MessageEvent<SyncPayload>) => {
        const data = event.data;
        if (!data || data.senderId === tabIdRef.current) return;
        if (data.orders) setOrders(data.orders);
        if (data.kdsTickets) setKdsTickets(data.kdsTickets);
        if (data.tableAlerts) setTableAlerts(data.tableAlerts);
        if (data.tableCarts) setTableCarts(data.tableCarts);
        if (data.restaurant) setRestaurant(data.restaurant);
        if (data.loyaltyAccount) setLoyaltyAccount(data.loyaltyAccount);
        if (data.categories) setCategories(data.categories);
        if (data.menuItems) setMenuItems(data.menuItems);
      };
      return () => ch.close();
    }
  }, []);

  // Real Firebase Owner Provisioning & Real-Time Firestore Listeners (Connected Mode)
  useEffect(() => {
    if (!isConnectedMode || !session || session.isDemo || !session.uid) {
      return;
    }

    let cancelled = false;
    let unsubOrders: (() => void) | null = null;
    let unsubAlerts: (() => void) | null = null;

    const initLiveOwner = async () => {
      try {
        let pendingVenue: { restaurantName?: string; city?: string } | null = null;
        try {
          const rawPending = window.localStorage.getItem("tablepilot_pending_venue_setup");
          if (rawPending) {
            pendingVenue = JSON.parse(rawPending);
            window.localStorage.removeItem("tablepilot_pending_venue_setup");
          }
        } catch {
          // ignore
        }

        const loaded = await bootstrapOrLoadOwnerWorkspace({
          uid: session.uid,
          email: session.email || "",
          displayName: session.displayName || "",
          seedRestaurant: DEMO_RESTAURANT,
          seedBranch: DEMO_BRANCHES[0],
          seedCategories: DEMO_CATEGORIES,
          seedMenuItems: DEMO_MENU_ITEMS,
          seedTables: DEMO_TABLES,
          pendingVenue,
        });

        if (cancelled || !loaded) return;

        setOrganization((prev) => ({
          ...prev,
          id: loaded.orgId,
          name: loaded.restaurant.name,
          ownerUid: session.uid,
        }));
        setRestaurant(loaded.restaurant);
        setBranches(loaded.branches);
        setActiveBranchId(loaded.branches[0]?.id || "branch_main");
        setCategories(loaded.categories);
        setMenuItems(loaded.menuItems);
        setTables(loaded.tables);
        if (loaded.tables[1]?.token) {
          setActiveTableToken(loaded.tables[1].token);
        }
        setIsFirebaseLiveSynced(true);

        // Subscribe to real-time guest orders & table alerts from any device
        unsubOrders = subscribeOwnerLiveOrdersFromFirestore(
          loaded.restaurant.slug,
          (liveOrders) => {
            if (cancelled || liveOrders.length === 0) return;
            setOrders(liveOrders);
            const rebuiltTickets: KitchenTicket[] = liveOrders.map((o) => ({
              id: `kds_${o.id}`,
              orderId: o.id,
              orderNumber: o.orderNumber,
              tableNumber: o.tableNumber,
              tableToken: o.tableToken,
              branchId: o.branchId,
              station: o.items[0]?.station || "hot_line",
              status: o.status,
              items: o.items,
              priority: "normal",
              createdAt: o.createdAt,
              updatedAt: o.updatedAt,
            }));
            setKdsTickets(rebuiltTickets);
          }
        );

        unsubAlerts = subscribeOwnerLiveAlertsFromFirestore(
          loaded.restaurant.slug,
          (liveAlerts) => {
            if (cancelled || liveAlerts.length === 0) return;
            setTableAlerts(liveAlerts);
          }
        );
      } catch (err) {
        console.warn("[TablePilot Owner Firestore Sync Fallback]:", err);
      }
    };

    initLiveOwner();

    return () => {
      cancelled = true;
      unsubOrders?.();
      unsubAlerts?.();
    };
  }, [isConnectedMode, session]);

  const loadGuestVenueBySlug = useCallback(
    async (slug: string) => {
      if (!isConnectedMode || !slug || loadedGuestSlugRef.current === slug) return;
      loadedGuestSlugRef.current = slug;
      try {
        const snapshot = await loadPublicRestaurantFromFirestore(slug);
        if (!snapshot) return;
        setRestaurant((prev) => ({
          ...prev,
          slug: snapshot.restaurant.slug,
          name: snapshot.restaurant.name,
          cuisineTypes: snapshot.restaurant.cuisineTypes || prev.cuisineTypes,
          upiId: snapshot.restaurant.upiId ?? prev.upiId,
          upiPayeeName: snapshot.restaurant.upiPayeeName ?? prev.upiPayeeName,
          taxConfig: snapshot.restaurant.taxConfig || prev.taxConfig,
        }));
        if (snapshot.categories.length > 0) setCategories(snapshot.categories);
        if (snapshot.menuItems.length > 0) setMenuItems(snapshot.menuItems);
        if (snapshot.tables.length > 0) {
          setTables(snapshot.tables);
          setActiveTableToken((prevToken) =>
            snapshot.tables.some((t) => t.token === prevToken)
              ? prevToken
              : snapshot.tables[1]?.token || snapshot.tables[0].token
          );
        }
        setIsFirebaseLiveSynced(true);
      } catch (err) {
        console.warn("[TablePilot Public Venue Load]", err);
      }
    },
    [isConnectedMode]
  );

  // Sync active table cart across phones in real time when connected to Firestore
  useEffect(() => {
    if (!isConnectedMode || !restaurant.slug || !activeTableToken) return;
    const unsub = subscribeLiveTableCartFromFirestore(
      restaurant.slug,
      activeTableToken,
      (remoteCart, remoteScratch) => {
        setTableCarts((prev) => {
          const currentJson = JSON.stringify(prev[activeTableToken] || []);
          const nextJson = JSON.stringify(remoteCart);
          if (currentJson === nextJson) return prev;
          return { ...prev, [activeTableToken]: remoteCart };
        });
        setScratchDiscountPaise((prev) => (prev === remoteScratch ? prev : remoteScratch));
      }
    );
    return () => {
      unsub?.();
    };
  }, [isConnectedMode, restaurant.slug, activeTableToken]);

  const trackGuestOrderToken = useCallback(
    (slug: string, orderToken: string) => {
      if (!isConnectedMode || !slug || !orderToken) return () => {};
      const unsub = subscribeLiveOrderFromFirestore(slug, orderToken, (remoteOrder) => {
        setOrders((prev) => {
          const exists = prev.some((o) => o.orderToken === remoteOrder.orderToken);
          if (exists) {
            return prev.map((o) =>
              o.orderToken === remoteOrder.orderToken ? remoteOrder : o
            );
          }
          return [remoteOrder, ...prev];
        });
      });
      return () => {
        unsub?.();
      };
    },
    [isConnectedMode]
  );

  const broadcastSync = (patch: Omit<SyncPayload, "senderId">) => {
    const fullPayload: SyncPayload = {
      senderId: tabIdRef.current,
      ...patch,
    };
    try {
      const existingRaw = window.localStorage.getItem(SYNC_STORAGE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : {};
      window.localStorage.setItem(
        SYNC_STORAGE_KEY,
        JSON.stringify({ ...existing, ...patch })
      );
    } catch {
      // ignore quota error
    }
    channelRef.current?.postMessage(fullPayload);
  };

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

  const setCartForActiveTable = (updater: (prev: CartItem[]) => CartItem[]) => {
    setTableCarts((prevMap) => {
      const prevList = prevMap[activeTableToken] || [];
      const nextList = updater(prevList);
      const nextMap = { ...prevMap, [activeTableToken]: nextList };
      broadcastSync({ tableCarts: nextMap });
      if (isConnectedMode && restaurant.slug) {
        void writeLiveTableCartToFirestore(
          restaurant.slug,
          activeTableToken,
          nextList,
          nextList.length === 0 ? 0 : scratchDiscountPaise
        ).catch((err) => console.warn("[TablePilot Cart Sync]", err));
      }
      return nextMap;
    });
    setCurrentQuote(null);
  };

  const addToCart = (item: CartItem) => {
    setCartForActiveTable((prev) => {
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
  };

  const addCustomCartItem = (
    name: string,
    notes?: string,
    pricePaise: number = 25000,
    station: KitchenStation = "hot_line",
    categoryId?: string,
    imageUrl?: string,
    description?: string
  ) => {
    const cleanName = name.trim();
    const customItem: MenuItem = {
      id: `custom_${Date.now()}`,
      restaurantId: restaurant.id,
      categoryId: categoryId || categories[0]?.id || "cat_mains",
      name: cleanName,
      description:
        description ||
        "Custom dish request added via Smart Search, subject to kitchen confirmation.",
      pricePaise,
      imageUrl: imageUrl || resolveFoodPhotoUrl(cleanName),
      assetSource: "licensed_stock",
      station,
      prepMinutes: 15,
      dietaryTags: ["veg"],
      allergens: [],
      allergenReviewed: true,
      variants: [],
      modifierGroups: [],
      isAvailable: true,
      isPublished: true,
    };

    addToCart({
      id: `ci_custom_${Date.now()}`,
      menuItem: customItem,
      unitPricePaise: pricePaise,
      quantity: 1,
      modifiers: [],
      notes: notes || "Off-menu custom guest request",
    });
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCartForActiveTable((prev) =>
      prev
        .map((c) =>
          c.id === cartItemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const clearCart = () => {
    setCartForActiveTable(() => []);
    setScratchDiscountPaise(0);
  };

  const generateCartQuote = (discountPaise: number = scratchDiscountPaise): OrderQuote => {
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

  const sendTableServiceAlert = (
    tableToken: string,
    type: TableServiceAlertType,
    customMessage?: string,
    amountPaise?: number
  ): TableServiceAlert => {
    const matchedTable =
      tables.find((t) => t.token === tableToken) || tables[1];
    const defaultMessages: Record<TableServiceAlertType, string> = {
      need_water: `${matchedTable.tableNumber} requested drinking water`,
      extra_cutlery: `${matchedTable.tableNumber} requested extra cutlery`,
      call_server: `${matchedTable.tableNumber} called for a server`,
      high_five_chef: `${matchedTable.tableNumber} sent a High-Five to the Chef!`,
      payment_done: `${matchedTable.tableNumber} Paid ${
        amountPaise ? `₹${Math.round(amountPaise / 100)}` : ""
      }`,
    };

    const alert: TableServiceAlert = {
      id: `al_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tableNumber: matchedTable.tableNumber,
      tableToken: matchedTable.token,
      type,
      message: customMessage || defaultMessages[type],
      amountPaise,
      timestamp: Date.now(),
      acknowledged: false,
    };

    setTableAlerts((prev) => {
      const next = [alert, ...prev];
      broadcastSync({ tableAlerts: next });
      return next;
    });

    if (isConnectedMode && restaurant.slug) {
      void sendLiveTableAlertToFirestore(restaurant.slug, alert).catch((err) =>
        console.warn("[TablePilot Alert Firestore Write]", err)
      );
    }

    return alert;
  };

  const acknowledgeTableAlert = (alertId: string) => {
    setTableAlerts((prev) => {
      const next = prev.map((a) =>
        a.id === alertId ? { ...a, acknowledged: true } : a
      );
      broadcastSync({ tableAlerts: next });
      return next;
    });

    if (isConnectedMode && restaurant.slug) {
      void acknowledgeLiveAlertInFirestore(restaurant.slug, alertId).catch(
        (err) => console.warn("[TablePilot Alert Ack Write]", err)
      );
    }
  };

  const grantNextVisitCashback = (amountPaise: number, orderNumber: string) => {
    const now = Date.now();
    const reward = {
      id: `rw_cb_${now}`,
      title: `Next-Visit Cashback (From ${orderNumber})`,
      code: `TP-CB-${Math.floor(1000 + Math.random() * 9000)}`,
      discountPaise: amountPaise,
      redeemed: false,
      expiresAt: now + 30 * 24 * 60 * 60 * 1000,
    };
    setLoyaltyAccount((prev) => {
      const next: LoyaltyAccount = {
        ...prev,
        availableRewards: [reward, ...prev.availableRewards],
      };
      broadcastSync({ loyaltyAccount: next });
      return next;
    });
  };

  const placeGuestOrder = (params: {
    idempotencyKey: string;
    whatsappOptIn?: boolean;
    guestPhone?: string;
    discountPaise?: number;
    paymentMethodLabel?: string;
  }): Order => {
    const duplicate = orders.find((o) => o.idempotencyKey === params.idempotencyKey);
    if (duplicate) return duplicate;

    const appliedDiscount = params.discountPaise ?? scratchDiscountPaise;
    const quote = currentQuote || generateCartQuote(appliedDiscount);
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
      status: "accepted", // Stage 1: Payment Confirmed
      paymentStatus: "demo_settled",
      whatsappOptIn: params.whatsappOptIn,
      guestPhone: params.guestPhone,
      createdAt: now,
      updatedAt: now,
    };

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
        status: "accepted",
        items,
        priority: "normal",
        createdAt: now,
        updatedAt: now,
      })
    );

    const nextOrders = [newOrder, ...orders];
    const nextTickets = [...newTickets, ...kdsTickets];
    setOrders(nextOrders);
    setKdsTickets(nextTickets);

    setTables((prev) =>
      prev.map((t) =>
        t.id === matchedTable.id
          ? { ...t, currentStatus: "occupied", activeOrderId: orderId }
          : t
      )
    );

    // Send real-time Owner Dashboard payment notification
    const alert: TableServiceAlert = {
      id: `al_pay_${now}`,
      tableNumber: matchedTable.tableNumber,
      tableToken: matchedTable.token,
      type: "payment_done",
      message: `${matchedTable.tableNumber} Paid ₹${Math.round(
        newOrder.totalPaise / 100
      )} (${params.paymentMethodLabel || "UPI QR"})`,
      amountPaise: newOrder.totalPaise,
      timestamp: now,
      acknowledged: false,
    };
    const nextAlerts = [alert, ...tableAlerts];
    setTableAlerts(nextAlerts);

    // Auto-save 5% Next-Visit Cashback (min ₹25) into Diner Wallet
    const cashbackPaise = Math.max(2500, Math.round(newOrder.totalPaise * 0.05));
    const cbReward = {
      id: `rw_cb_${now}`,
      title: `Next-Visit Cashback (${orderNum})`,
      code: `TP-CB-${Math.floor(1000 + Math.random() * 9000)}`,
      discountPaise: cashbackPaise,
      redeemed: false,
      expiresAt: now + 30 * 24 * 60 * 60 * 1000,
    };

    const stampCheck = canAwardQualifyingVisitStamp(
      loyaltyAccount,
      newOrder.totalPaise
    );
    const nextStamps = stampCheck.eligible
      ? (loyaltyAccount.stampsCount + 1) % 6
      : loyaltyAccount.stampsCount;
    const nextLoyalty: LoyaltyAccount = {
      ...loyaltyAccount,
      stampsCount: nextStamps,
      totalVisits: stampCheck.eligible
        ? loyaltyAccount.totalVisits + 1
        : loyaltyAccount.totalVisits,
      lastQualifyingVisitAt: stampCheck.eligible
        ? now
        : loyaltyAccount.lastQualifyingVisitAt,
      availableRewards: [cbReward, ...loyaltyAccount.availableRewards],
    };
    setLoyaltyAccount(nextLoyalty);

    const nextCarts = { ...tableCarts, [activeTableToken]: [] };
    setTableCarts(nextCarts);
    setCurrentQuote(null);
    setScratchDiscountPaise(0);

    broadcastSync({
      orders: nextOrders,
      kdsTickets: nextTickets,
      tableAlerts: nextAlerts,
      loyaltyAccount: nextLoyalty,
      tableCarts: nextCarts,
    });

    if (isConnectedMode && restaurant.slug) {
      void createLiveGuestOrderInFirestore(restaurant.slug, newOrder).catch((err) =>
        console.warn("[TablePilot Live Order Write]", err)
      );
      void sendLiveTableAlertToFirestore(restaurant.slug, alert).catch((err) =>
        console.warn("[TablePilot Live Pay Alert Write]", err)
      );
      void writeLiveTableCartToFirestore(restaurant.slug, activeTableToken, [], 0).catch(
        (err) => console.warn("[TablePilot Clear Cart Write]", err)
      );
    }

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
    const nextTickets = kdsTickets.map((t) => {
      if (t.id === ticketId) {
        targetOrderId = t.orderId;
        return { ...t, status, updatedAt: now };
      }
      return t;
    });
    setKdsTickets(nextTickets);

    if (targetOrderId) {
      let targetOrderToken = "";
      const nextOrders = orders.map((o) => {
        if (o.id === targetOrderId) {
          targetOrderToken = o.orderToken;
          return { ...o, status, updatedAt: now };
        }
        return o;
      });
      setOrders(nextOrders);
      broadcastSync({ orders: nextOrders, kdsTickets: nextTickets });
      if (isConnectedMode && restaurant.slug && targetOrderToken) {
        void updateLiveOrderStageInFirestore(restaurant.slug, targetOrderToken, status).catch(
          (err) => console.warn("[TablePilot KDS Stage Sync]", err)
        );
      }
      recordAudit("KDS_STATUS_TRANSITION", "kdsTicket", ticketId, {
        status,
        orderId: targetOrderId,
      });
    }
  };

  const transitionOrderStage = (orderId: string, status: OrderTicketStatus) => {
    const now = Date.now();
    let targetOrderToken = "";
    const nextOrders = orders.map((o) => {
      if (o.id === orderId) {
        targetOrderToken = o.orderToken;
        return { ...o, status, updatedAt: now };
      }
      return o;
    });
    const nextTickets = kdsTickets.map((t) =>
      t.orderId === orderId ? { ...t, status, updatedAt: now } : t
    );
    setOrders(nextOrders);
    setKdsTickets(nextTickets);
    broadcastSync({ orders: nextOrders, kdsTickets: nextTickets });
    if (isConnectedMode && restaurant.slug && targetOrderToken) {
      void updateLiveOrderStageInFirestore(restaurant.slug, targetOrderToken, status).catch(
        (err) => console.warn("[TablePilot Order Stage Sync]", err)
      );
    }
    recordAudit("OWNER_ORDER_STAGE_TRANSITION", "order", orderId, { status });
  };

  const toggleTableToken = (tableId: string) => {
    const updatedTables = tables.map((t) =>
      t.id === tableId ? { ...t, isTokenActive: !t.isTokenActive } : t
    );
    setTables(updatedTables);
    const updated = updatedTables.find((t) => t.id === tableId);
    if (isConnectedMode && session && !session.isDemo && updated) {
      void saveOwnerTable(session.uid, organization.id, restaurant, updated, updatedTables).catch(
        (err) => console.warn("[TablePilot Toggle Table Write]", err)
      );
    }
    recordAudit("TABLE_TOKEN_TOGGLED", "table", tableId, {});
  };

  const regenerateTableToken = (tableId: string) => {
    const newToken = `tp-${Math.random().toString(36).slice(2, 10)}`;
    const updatedTables = tables.map((t) =>
      t.id === tableId ? { ...t, token: newToken, isTokenActive: true } : t
    );
    setTables(updatedTables);
    const updated = updatedTables.find((t) => t.id === tableId);
    if (isConnectedMode && session && !session.isDemo && updated) {
      void saveOwnerTable(session.uid, organization.id, restaurant, updated, updatedTables).catch(
        (err) => console.warn("[TablePilot Regen Table Write]", err)
      );
    }
    recordAudit("TABLE_TOKEN_REGENERATED", "table", tableId, { newToken });
  };

  const addTable = (
    table: Omit<DiningTable, "id" | "token" | "isTokenActive">
  ) => {
    const id = `tbl_${Date.now()}`;
    const token = `tp-${Math.random().toString(36).slice(2, 10)}`;
    const newTable: DiningTable = { ...table, id, token, isTokenActive: true };
    const nextTables = [...tables, newTable];
    setTables(nextTables);
    if (isConnectedMode && session && !session.isDemo) {
      void saveOwnerTable(session.uid, organization.id, restaurant, newTable, nextTables).catch(
        (err) => console.warn("[TablePilot Add Table Write]", err)
      );
    }
    recordAudit("TABLE_CREATED", "table", id, { tableNumber: table.tableNumber });
  };

  const toggleMenuItemAvailability = (itemId: string) => {
    const nextMenu = menuItems.map((m) =>
      m.id === itemId ? { ...m, isAvailable: !m.isAvailable } : m
    );
    setMenuItems(nextMenu);
    const updated = nextMenu.find((m) => m.id === itemId);
    if (isConnectedMode && session && !session.isDemo && updated) {
      void saveOwnerMenuItem(session.uid, organization.id, restaurant, updated).catch(
        (err) => console.warn("[TablePilot Menu Avail Write]", err)
      );
    }
  };

  const updateMenuItemPrice = (itemId: string, newPricePaise: number) => {
    const nextMenu = menuItems.map((m) =>
      m.id === itemId ? { ...m, pricePaise: newPricePaise } : m
    );
    setMenuItems(nextMenu);
    const updated = nextMenu.find((m) => m.id === itemId);
    if (isConnectedMode && session && !session.isDemo && updated) {
      void saveOwnerMenuItem(session.uid, organization.id, restaurant, updated).catch(
        (err) => console.warn("[TablePilot Menu Price Write]", err)
      );
    }
    recordAudit("MENU_PRICE_UPDATED", "menuItem", itemId, { newPricePaise });
  };

  const approveMenuItemAllergens = (itemId: string) => {
    const nextMenu = menuItems.map((m) =>
      m.id === itemId ? { ...m, allergenReviewed: true, isPublished: true } : m
    );
    setMenuItems(nextMenu);
    broadcastSync({ menuItems: nextMenu });
    const updated = nextMenu.find((m) => m.id === itemId);
    if (isConnectedMode && session && !session.isDemo && updated) {
      void saveOwnerMenuItem(session.uid, organization.id, restaurant, updated).catch(
        (err) => console.warn("[TablePilot Menu Allergen Write]", err)
      );
    }
    recordAudit("MENU_ALLERGEN_APPROVED", "menuItem", itemId, {});
  };

  const addMenuItem = (item: Omit<MenuItem, "id">) => {
    const id = `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const created: MenuItem = { ...item, id };
    const nextMenu = [...menuItems, created];
    setMenuItems(nextMenu);
    broadcastSync({ menuItems: nextMenu });
    if (isConnectedMode && session && !session.isDemo) {
      void saveOwnerMenuItem(session.uid, organization.id, restaurant, created).catch(
        (err) => console.warn("[TablePilot Add Menu Write]", err)
      );
    }
    recordAudit("MENU_ITEM_ADDED", "menuItem", id, { name: item.name });
  };

  const addMenuItemsBulk = (items: Omit<MenuItem, "id">[]): MenuItem[] => {
    const now = Date.now();
    const createdList: MenuItem[] = items.map((item, idx) => ({
      ...item,
      id: `item_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
    }));
    const nextMenu = [...menuItems, ...createdList];
    setMenuItems(nextMenu);
    broadcastSync({ menuItems: nextMenu, categories });
    if (isConnectedMode && session && !session.isDemo) {
      void saveOwnerMenuItemsBulk(
        session.uid,
        organization.id,
        restaurant,
        createdList,
        categories
      ).catch((err) => console.warn("[TablePilot Bulk Menu Write]", err));
    }
    recordAudit("MENU_ITEMS_BULK_UPLOADED", "menuItem", restaurant.id, {
      count: createdList.length,
    });
    return createdList;
  };

  const addCategory = (name: string, description?: string): MenuCategory => {
    const id = `cat_${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/(^_|_$)/g, "")}_${Date.now().toString().slice(-4)}`;
    const newCat: MenuCategory = {
      id,
      restaurantId: restaurant.id,
      name: name.trim(),
      description: description?.trim() || `${name.trim()} selection`,
      sortOrder: categories.length + 1,
      isVisible: true,
    };
    const nextCats = [...categories, newCat];
    setCategories(nextCats);
    broadcastSync({ categories: nextCats });
    if (isConnectedMode && session && !session.isDemo) {
      void saveOwnerMenuItemsBulk(
        session.uid,
        organization.id,
        restaurant,
        [],
        nextCats
      ).catch((err) => console.warn("[TablePilot Add Category Write]", err));
    }
    recordAudit("MENU_CATEGORY_CREATED", "category", id, { name: newCat.name });
    return newCat;
  };

  const publishAllMenuItems = (): number => {
    const unreviewedCount = menuItems.filter(
      (m) => !m.allergenReviewed || !m.isPublished
    ).length;
    if (unreviewedCount === 0) return 0;
    const nextMenu = menuItems.map((m) => ({
      ...m,
      allergenReviewed: true,
      isPublished: true,
    }));
    setMenuItems(nextMenu);
    broadcastSync({ menuItems: nextMenu });
    if (isConnectedMode && session && !session.isDemo) {
      void saveOwnerMenuItemsBulk(
        session.uid,
        organization.id,
        restaurant,
        nextMenu,
        categories
      ).catch((err) => console.warn("[TablePilot Publish All Write]", err));
    }
    recordAudit("MENU_ALL_PUBLISHED", "menuItem", restaurant.id, {
      count: unreviewedCount,
    });
    return unreviewedCount;
  };

  const approveInvoice = (invoiceId: string) => {
    const now = Date.now();
    const target = invoices.find((i) => i.id === invoiceId);
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: "approved",
              reviewedAt: now,
              reviewedByUid: "demo_owner_01",
            }
          : inv
      )
    );

    if (target) {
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
    const nextOrders = orders.map((o) =>
      o.id === orderId
        ? { ...o, paymentStatus: "demo_settled" as const, updatedAt: now }
        : o
    );
    setOrders(nextOrders);
    broadcastSync({ orders: nextOrders });
    recordAudit("CASHIER_PAYMENT_SETTLED", "order", orderId, { methodLabel });
  };

  const refundOrder = (orderId: string, reason: string) => {
    const now = Date.now();
    const nextOrders = orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            paymentStatus: "refunded" as const,
            status: "cancelled" as const,
            updatedAt: now,
          }
        : o
    );
    setOrders(nextOrders);
    broadcastSync({ orders: nextOrders });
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
    if (type === "assistance") {
      sendTableServiceAlert(tableToken, "call_server");
    }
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
      broadcastSync({ loyaltyAccount: res.updatedAccount });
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
    const nextLoyalty: LoyaltyAccount = {
      ...loyaltyAccount,
      scratchCardsAvailable: loyaltyAccount.scratchCardsAvailable - 1,
      availableRewards: [
        {
          id: `rw_scr_${now}`,
          title: rewardTitle,
          code: `TP-SCR-${Math.floor(1000 + Math.random() * 9000)}`,
          discountPaise: 10000,
          redeemed: false,
          expiresAt: now + 14 * 24 * 60 * 60 * 1000,
        },
        ...loyaltyAccount.availableRewards,
      ],
    };
    setLoyaltyAccount(nextLoyalty);
    broadcastSync({ loyaltyAccount: nextLoyalty });
    recordAudit("SCRATCH_CARD_REVEALED", "loyaltyAccount", loyaltyAccount.id, {
      rewardTitle,
    });
    return { success: true, rewardTitle };
  };

  const updateRestaurantSettings = (patch: Partial<Restaurant>) => {
    const next = { ...restaurant, ...patch, updatedAt: Date.now() };
    setRestaurant(next);
    broadcastSync({ restaurant: next });
    if (isConnectedMode && session && !session.isDemo) {
      void saveOwnerRestaurantSettings(
        session.uid,
        organization.id,
        next,
        categories,
        menuItems,
        tables
      ).catch((err) => console.warn("[TablePilot Settings Write]", err));
    }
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
        tableAlerts,
        isFirebaseLiveSynced,
        loadGuestVenueBySlug,
        trackGuestOrderToken,
        activeTableToken,
        setActiveTableToken,
        cart,
        addToCart,
        addCustomCartItem,
        updateCartQuantity,
        clearCart,
        currentQuote,
        scratchDiscountPaise,
        setScratchDiscountPaise,
        generateCartQuote,
        placeGuestOrder,
        transitionKdsTicket,
        transitionOrderStage,
        sendTableServiceAlert,
        acknowledgeTableAlert,
        grantNextVisitCashback,
        toggleTableToken,
        regenerateTableToken,
        addTable,
        toggleMenuItemAvailability,
        updateMenuItemPrice,
        approveMenuItemAllergens,
        addMenuItem,
        addMenuItemsBulk,
        addCategory,
        publishAllMenuItems,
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
