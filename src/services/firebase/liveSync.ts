/**
 * TablePilot Live Firebase Cloud Firestore Sync Engine
 * Provides real-time multi-device persistence across Owner Dashboard, Kitchen, and Guest QR Tablets/Phones
 * while respecting deny-by-default multi-tenant Security Rules.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  Unsubscribe,
} from "firebase/firestore";
import { getClientFirestore } from "@/lib/firebase/client";
import {
  Branch,
  MenuCategory,
  MenuItem,
  Order,
  OrderTicketStatus,
  Restaurant,
  DiningTable,
  TableServiceAlert,
} from "@/types";
import type { CartItem } from "@/services/demo/WorkspaceContext";

export function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function slugifyRestaurantName(name: string, uid?: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 32);
  const cleanBase = base || "my-restaurant";
  if (!uid) return cleanBase;
  return `${cleanBase}-${uid.slice(0, 5).toLowerCase()}`;
}

export interface BootstrappedTenantState {
  orgId: string;
  restaurant: Restaurant;
  branches: Branch[];
  categories: MenuCategory[];
  menuItems: MenuItem[];
  tables: DiningTable[];
}

/**
 * Ensures an authenticated Firebase owner user has a provisioned tenant workspace in Cloud Firestore
 * and hydrates their live restaurant, menu, and table records.
 */
export async function bootstrapOrLoadOwnerWorkspace(params: {
  uid: string;
  email: string;
  displayName: string;
  seedRestaurant: Restaurant;
  seedBranch: Branch;
  seedCategories: MenuCategory[];
  seedMenuItems: MenuItem[];
  seedTables: DiningTable[];
  pendingVenue?: {
    restaurantName?: string;
    city?: string;
  } | null;
}): Promise<BootstrappedTenantState | null> {
  const db = getClientFirestore();
  if (!db) return null;

  const {
    uid,
    email,
    displayName,
    seedRestaurant,
    seedBranch,
    seedCategories,
    seedMenuItems,
    seedTables,
    pendingVenue,
  } = params;

  const now = new Date().toISOString();
  const orgId = `org_${uid}`;
  const restaurantId = "rest_main";
  const branchId = "branch_main";

  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  const orgRef = doc(db, "organizations", orgId);
  const orgSnap = await getDoc(orgRef);

  if (!orgSnap.exists()) {
    const venueName =
      pendingVenue?.restaurantName?.trim() ||
      (displayName ? `${displayName.split(" ")[0]}'s Kitchen` : seedRestaurant.name);
    const venueCity = pendingVenue?.city?.trim() || seedBranch.address.city;
    const slug = slugifyRestaurantName(venueName, uid);

    await setDoc(
      orgRef,
      stripUndefined({
        id: orgId,
        name: venueName,
        ownerUid: uid,
        billingPlan: "starter",
        createdAt: now,
        updatedAt: now,
      })
    );

    await setDoc(
      doc(db, "organizations", orgId, "members", uid),
      stripUndefined({
        id: uid,
        orgId,
        uid,
        email,
        displayName,
        role: "owner",
        assignedBranches: [branchId],
        isActive: true,
        joinedAt: now,
      })
    );

    const newRestaurant: Restaurant = {
      ...seedRestaurant,
      id: restaurantId,
      orgId,
      name: venueName,
      slug,
      upiPayeeName: venueName,
      isPublished: true,
    };

    const newBranch: Branch = {
      ...seedBranch,
      id: branchId,
      orgId,
      restaurantId,
      name: `${venueCity} Main`,
      address: {
        ...seedBranch.address,
        city: venueCity,
      },
    };

    const scopedCategories = seedCategories.map((cat) => ({
      ...cat,
      orgId,
      restaurantId,
    }));

    const scopedMenuItems = seedMenuItems.map((item) => ({
      ...item,
      orgId,
      restaurantId,
    }));

    const scopedTables = seedTables.map((tbl, idx) => ({
      ...tbl,
      orgId,
      restaurantId,
      branchId,
      token: `${slug.slice(0, 12)}-t${String(idx + 1).padStart(2, "0")}`,
    }));

    await setDoc(
      doc(db, "organizations", orgId, "restaurants", restaurantId),
      stripUndefined({ ...newRestaurant, ownerUid: uid, updatedAt: now })
    );

    await setDoc(
      doc(db, "organizations", orgId, "restaurants", restaurantId, "branches", branchId),
      stripUndefined(newBranch)
    );

    await Promise.all([
      ...scopedCategories.map((c) =>
        setDoc(
          doc(db, "organizations", orgId, "restaurants", restaurantId, "categories", c.id),
          stripUndefined(c)
        )
      ),
      ...scopedMenuItems.map((m) =>
        setDoc(
          doc(db, "organizations", orgId, "restaurants", restaurantId, "menuItems", m.id),
          stripUndefined(m)
        )
      ),
      ...scopedTables.map((t) =>
        setDoc(
          doc(
            db,
            "organizations",
            orgId,
            "restaurants",
            restaurantId,
            "branches",
            branchId,
            "tables",
            t.id
          ),
          stripUndefined(t)
        )
      ),
    ]);

    await syncPublicRestaurantProjection(uid, newRestaurant, scopedCategories, scopedMenuItems, scopedTables);

    await setDoc(
      userRef,
      stripUndefined({
        uid,
        email,
        displayName,
        activeOrgId: orgId,
        activeRestaurantId: restaurantId,
        restaurantSlug: slug,
        createdAt: userSnap.exists() ? userSnap.data()?.createdAt || now : now,
        updatedAt: now,
      }),
      { merge: true }
    );

    return {
      orgId,
      restaurant: newRestaurant,
      branches: [newBranch],
      categories: scopedCategories,
      menuItems: scopedMenuItems,
      tables: scopedTables,
    };
  }

  // Load existing provisioned tenant workspace from Firestore
  const restSnap = await getDoc(doc(db, "organizations", orgId, "restaurants", restaurantId));
  const branchSnap = await getDoc(
    doc(db, "organizations", orgId, "restaurants", restaurantId, "branches", branchId)
  );
  const [catSnap, menuSnap, tablesSnap] = await Promise.all([
    getDocs(collection(db, "organizations", orgId, "restaurants", restaurantId, "categories")),
    getDocs(collection(db, "organizations", orgId, "restaurants", restaurantId, "menuItems")),
    getDocs(
      collection(
        db,
        "organizations",
        orgId,
        "restaurants",
        restaurantId,
        "branches",
        branchId,
        "tables"
      )
    ),
  ]);

  const loadedRestaurant = restSnap.exists()
    ? (restSnap.data() as Restaurant)
    : { ...seedRestaurant, id: restaurantId, orgId };
  const loadedBranch = branchSnap.exists()
    ? (branchSnap.data() as Branch)
    : { ...seedBranch, id: branchId, orgId, restaurantId };
  const loadedCategories = !catSnap.empty
    ? (catSnap.docs.map((d) => d.data() as MenuCategory).sort((a, b) => a.sortOrder - b.sortOrder))
    : seedCategories;
  const loadedMenu = !menuSnap.empty
    ? (menuSnap.docs.map((d) => d.data() as MenuItem))
    : seedMenuItems;
  const loadedTables = !tablesSnap.empty
    ? (tablesSnap.docs.map((d) => d.data() as DiningTable))
    : seedTables;

  // Ensure public projection stays aligned
  await syncPublicRestaurantProjection(
    uid,
    loadedRestaurant,
    loadedCategories,
    loadedMenu,
    loadedTables
  );

  return {
    orgId,
    restaurant: loadedRestaurant,
    branches: [loadedBranch],
    categories: loadedCategories,
    menuItems: loadedMenu,
    tables: loadedTables,
  };
}

/**
 * Publishes safe public venue, UPI QR, tables, and menu projection to `/publicRestaurants/{slug}`
 * so any guest scanning a QR code on a separate device loads live restaurant data.
 */
export async function syncPublicRestaurantProjection(
  ownerUid: string,
  restaurant: Restaurant,
  categories: MenuCategory[],
  menuItems: MenuItem[],
  tables: DiningTable[]
): Promise<void> {
  const db = getClientFirestore();
  if (!db || !restaurant.slug) return;

  const publicRef = doc(db, "publicRestaurants", restaurant.slug);
  await setDoc(
    publicRef,
    stripUndefined({
      slug: restaurant.slug,
      ownerUid,
      name: restaurant.name,
      cuisineTypes: restaurant.cuisineTypes,
      upiId: restaurant.upiId || "",
      upiPayeeName: restaurant.upiPayeeName || restaurant.name,
      taxConfig: restaurant.taxConfig,
      categories,
      tables: tables.map((t) => ({
        id: t.id,
        branchId: t.branchId,
        restaurantId: t.restaurantId,
        orgId: t.orgId,
        tableNumber: t.tableNumber,
        zone: t.zone,
        capacity: t.capacity,
        token: t.token,
        isTokenActive: t.isTokenActive,
        currentStatus: t.currentStatus,
      })),
      updatedAt: new Date().toISOString(),
    }),
    { merge: true }
  );

  await Promise.all(
    menuItems.map((item) =>
      setDoc(
        doc(db, "publicRestaurants", restaurant.slug, "menuItems", item.id),
        stripUndefined(item)
      )
    )
  );
}

export async function saveOwnerRestaurantSettings(
  uid: string,
  orgId: string,
  restaurant: Restaurant,
  categories: MenuCategory[],
  menuItems: MenuItem[],
  tables: DiningTable[]
): Promise<void> {
  const db = getClientFirestore();
  if (!db) return;

  await setDoc(
    doc(db, "organizations", orgId, "restaurants", restaurant.id),
    stripUndefined({ ...restaurant, ownerUid: uid, updatedAt: new Date().toISOString() }),
    { merge: true }
  );
  await syncPublicRestaurantProjection(uid, restaurant, categories, menuItems, tables);
}

export async function saveOwnerMenuItem(
  uid: string,
  orgId: string,
  restaurant: Restaurant,
  item: MenuItem
): Promise<void> {
  const db = getClientFirestore();
  if (!db) return;

  await setDoc(
    doc(db, "organizations", orgId, "restaurants", restaurant.id, "menuItems", item.id),
    stripUndefined(item),
    { merge: true }
  );
  await setDoc(
    doc(db, "publicRestaurants", restaurant.slug, "menuItems", item.id),
    stripUndefined(item),
    { merge: true }
  );
}

export async function saveOwnerMenuItemsBulk(
  uid: string,
  orgId: string,
  restaurant: Restaurant,
  items: MenuItem[],
  categories?: MenuCategory[]
): Promise<void> {
  const db = getClientFirestore();
  if (!db) return;

  await Promise.all(
    items.map(async (item) => {
      await setDoc(
        doc(db, "organizations", orgId, "restaurants", restaurant.id, "menuItems", item.id),
        stripUndefined(item),
        { merge: true }
      );
      await setDoc(
        doc(db, "publicRestaurants", restaurant.slug, "menuItems", item.id),
        stripUndefined(item),
        { merge: true }
      );
    })
  );

  if (categories && categories.length > 0) {
    await Promise.all(
      categories.map((cat) =>
        setDoc(
          doc(db, "organizations", orgId, "restaurants", restaurant.id, "categories", cat.id),
          stripUndefined(cat),
          { merge: true }
        )
      )
    );
    await setDoc(
      doc(db, "publicRestaurants", restaurant.slug),
      stripUndefined({
        ownerUid: uid,
        slug: restaurant.slug,
        categories,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );
  }
}

export async function saveOwnerTable(
  uid: string,
  orgId: string,
  restaurant: Restaurant,
  table: DiningTable,
  allTables: DiningTable[]
): Promise<void> {
  const db = getClientFirestore();
  if (!db) return;

  await setDoc(
    doc(
      db,
      "organizations",
      orgId,
      "restaurants",
      restaurant.id,
      "branches",
      table.branchId,
      "tables",
      table.id
    ),
    stripUndefined(table),
    { merge: true }
  );

  await setDoc(
    doc(db, "publicRestaurants", restaurant.slug),
    stripUndefined({
      ownerUid: uid,
      slug: restaurant.slug,
      tables: allTables,
      updatedAt: new Date().toISOString(),
    }),
    { merge: true }
  );
}

export interface PublicVenueSnapshot {
  restaurant: Partial<Restaurant> & {
    slug: string;
    name: string;
    upiId?: string;
    upiPayeeName?: string;
  };
  categories: MenuCategory[];
  menuItems: MenuItem[];
  tables: DiningTable[];
}

export async function loadPublicRestaurantFromFirestore(
  slug: string
): Promise<PublicVenueSnapshot | null> {
  const db = getClientFirestore();
  if (!db || !slug) return null;

  const snap = await getDoc(doc(db, "publicRestaurants", slug));
  if (!snap.exists()) return null;

  const data = snap.data();
  const menuSnap = await getDocs(collection(db, "publicRestaurants", slug, "menuItems"));
  const menuItems = menuSnap.docs.map((d) => d.data() as MenuItem);

  return {
    restaurant: {
      slug: data.slug,
      name: data.name,
      cuisineTypes: data.cuisineTypes,
      upiId: data.upiId,
      upiPayeeName: data.upiPayeeName,
      taxConfig: data.taxConfig,
    },
    categories: (data.categories || []) as MenuCategory[],
    menuItems,
    tables: (data.tables || []) as DiningTable[],
  };
}

export async function writeLiveTableCartToFirestore(
  slug: string,
  tableToken: string,
  cart: CartItem[],
  scratchDiscountPaise: number
): Promise<void> {
  const db = getClientFirestore();
  if (!db || !slug || !tableToken) return;

  await setDoc(
    doc(db, "publicRestaurants", slug, "liveTables", tableToken),
    stripUndefined({
      tableToken,
      cart,
      scratchDiscountPaise,
      updatedAt: new Date().toISOString(),
    })
  );
}

export function subscribeLiveTableCartFromFirestore(
  slug: string,
  tableToken: string,
  onData: (cart: CartItem[], scratchDiscountPaise: number) => void
): Unsubscribe | null {
  const db = getClientFirestore();
  if (!db || !slug || !tableToken) return null;

  return onSnapshot(
    doc(db, "publicRestaurants", slug, "liveTables", tableToken),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      if (Array.isArray(data.cart)) {
        onData(data.cart as CartItem[], Number(data.scratchDiscountPaise || 0));
      }
    },
    (err) => console.warn("[TablePilot Table Cart Sync]", err)
  );
}

export async function createLiveGuestOrderInFirestore(
  slug: string,
  order: Order
): Promise<void> {
  const db = getClientFirestore();
  if (!db || !slug) return;

  await setDoc(
    doc(db, "publicRestaurants", slug, "liveOrders", order.orderToken),
    stripUndefined({
      ...order,
      status: "new",
    })
  );
}

export async function updateLiveOrderStageInFirestore(
  slug: string,
  orderToken: string,
  status: OrderTicketStatus
): Promise<void> {
  const db = getClientFirestore();
  if (!db || !slug || !orderToken) return;

  await updateDoc(doc(db, "publicRestaurants", slug, "liveOrders", orderToken), {
    status,
    updatedAt: new Date().toISOString(),
  });
}

export function subscribeLiveOrderFromFirestore(
  slug: string,
  orderToken: string,
  onData: (order: Order) => void
): Unsubscribe | null {
  const db = getClientFirestore();
  if (!db || !slug || !orderToken) return null;

  return onSnapshot(
    doc(db, "publicRestaurants", slug, "liveOrders", orderToken),
    (snap) => {
      if (!snap.exists()) return;
      onData(snap.data() as Order);
    },
    (err) => console.warn("[TablePilot Order Sync]", err)
  );
}

export function subscribeOwnerLiveOrdersFromFirestore(
  slug: string,
  onData: (orders: Order[]) => void
): Unsubscribe | null {
  const db = getClientFirestore();
  if (!db || !slug) return null;

  const q = query(
    collection(db, "publicRestaurants", slug, "liveOrders"),
    orderBy("createdAt", "desc"),
    limit(40)
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as Order));
    },
    (err) => console.warn("[TablePilot Owner Orders Sync]", err)
  );
}

export async function sendLiveTableAlertToFirestore(
  slug: string,
  alert: TableServiceAlert
): Promise<void> {
  const db = getClientFirestore();
  if (!db || !slug) return;

  await setDoc(
    doc(db, "publicRestaurants", slug, "liveAlerts", alert.id),
    stripUndefined(alert)
  );
}

export async function acknowledgeLiveAlertInFirestore(
  slug: string,
  alertId: string
): Promise<void> {
  const db = getClientFirestore();
  if (!db || !slug || !alertId) return;

  await updateDoc(doc(db, "publicRestaurants", slug, "liveAlerts", alertId), {
    acknowledged: true,
  });
}

export function subscribeOwnerLiveAlertsFromFirestore(
  slug: string,
  onData: (alerts: TableServiceAlert[]) => void
): Unsubscribe | null {
  const db = getClientFirestore();
  if (!db || !slug) return null;

  const q = query(
    collection(db, "publicRestaurants", slug, "liveAlerts"),
    orderBy("createdAt", "desc"),
    limit(30)
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as TableServiceAlert));
    },
    (err) => console.warn("[TablePilot Owner Alerts Sync]", err)
  );
}

export async function submitPublicInquiryToFirestore(payload: {
  name: string;
  email: string;
  phone?: string;
  restaurantName: string;
  message: string;
}): Promise<string> {
  const db = getClientFirestore();
  if (!db) {
    throw new Error("Firebase Firestore client is not initialized.");
  }

  const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  await setDoc(
    doc(db, "publicInquiries", inquiryId),
    stripUndefined({
      id: inquiryId,
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone?.trim() || "",
      restaurantName: payload.restaurantName.trim(),
      message: payload.message.trim(),
      createdAt: new Date().toISOString(),
    })
  );
  return inquiryId;
}
