import { onCall, HttpsError } from "firebase-functions/v2/https";
import { db, assertOrgMemberRole, writeAuditLog } from "../shared/auth";
import { assertIntegerPaise, computeTaxPaise } from "../shared/money";

/**
 * Resolves an unguessable table token without exposing private restaurant data.
 */
export const resolveTableToken = onCall(async (request) => {
  const { tableToken } = request.data as { tableToken?: string };
  if (!tableToken || typeof tableToken !== "string" || tableToken.length < 6) {
    throw new HttpsError("invalid-argument", "Invalid table token format.");
  }

  const tokenDoc = await db.collection("tableTokens").doc(tableToken).get();
  if (!tokenDoc.exists) {
    throw new HttpsError("not-found", "Table QR token not recognized.");
  }

  const data = tokenDoc.data()!;
  if (!data.isTokenActive) {
    throw new HttpsError("failed-precondition", "This table QR code has been revoked.");
  }

  return {
    restaurantSlug: data.restaurantSlug,
    restaurantName: data.restaurantName,
    branchId: data.branchId,
    tableNumber: data.tableNumber,
    zone: data.zone,
  };
});

/**
 * Authoritative server-side order quote generator.
 * Revalidates menu item prices, availability, and allergen review status.
 */
export const createOrderQuote = onCall(async (request) => {
  const { orgId, restaurantId, branchId, tableToken, items } = request.data as {
    orgId: string;
    restaurantId: string;
    branchId: string;
    tableToken: string;
    items: { menuItemId: string; quantity: number; modifierIds?: string[] }[];
  };

  if (!orgId || !restaurantId || !branchId || !Array.isArray(items) || items.length === 0) {
    throw new HttpsError("invalid-argument", "Invalid quote payload.");
  }

  const restSnap = await db
    .collection("organizations")
    .doc(orgId)
    .collection("restaurants")
    .doc(restaurantId)
    .get();

  if (!restSnap.exists) {
    throw new HttpsError("not-found", "Restaurant not found.");
  }
  const rest = restSnap.data()!;
  const gstPercent = rest.taxConfig?.gstPercentage ?? 5;
  const scPercent = rest.taxConfig?.serviceChargePercentage ?? 0;

  let subtotalPaise = 0;
  const resolvedItems = [];

  for (const reqItem of items) {
    if (!Number.isInteger(reqItem.quantity) || reqItem.quantity < 1 || reqItem.quantity > 50) {
      throw new HttpsError("invalid-argument", "Invalid item quantity.");
    }

    const menuSnap = await restSnap.ref.collection("menuItems").doc(reqItem.menuItemId).get();
    if (!menuSnap.exists) {
      throw new HttpsError("not-found", `Menu item ${reqItem.menuItemId} not found.`);
    }
    const menuData = menuSnap.data()!;
    if (!menuData.isAvailable || !menuData.isPublished || !menuData.allergenReviewed) {
      throw new HttpsError(
        "failed-precondition",
        `Item "${menuData.name}" is currently unavailable for ordering.`
      );
    }

    const unitPricePaise = assertIntegerPaise(menuData.pricePaise, "pricePaise");
    subtotalPaise += unitPricePaise * reqItem.quantity;

    resolvedItems.push({
      menuItemId: reqItem.menuItemId,
      name: menuData.name,
      quantity: reqItem.quantity,
      unitPricePaise,
      station: menuData.station || "hot_line",
    });
  }

  const gstPaise = computeTaxPaise(subtotalPaise, gstPercent);
  const serviceChargePaise = computeTaxPaise(subtotalPaise, scPercent);
  const totalPaise = subtotalPaise + gstPaise + serviceChargePaise;

  const now = Date.now();
  const quoteRef = db.collection("quotes").doc();
  const quote = {
    quoteId: quoteRef.id,
    orgId,
    restaurantId,
    branchId,
    tableToken,
    items: resolvedItems,
    subtotalPaise,
    gstPaise,
    serviceChargePaise,
    totalPaise,
    currency: "INR",
    issuedAt: now,
    expiresAt: now + 15 * 60 * 1000,
    consumed: false,
  };

  await quoteRef.set(quote);
  return quote;
});

/**
 * Idempotent, transactional order submission creating Order + Station KDS Tickets.
 */
export const submitOrderFromQuote = onCall(async (request) => {
  const { quoteId, idempotencyKey } = request.data as {
    quoteId: string;
    idempotencyKey: string;
  };

  if (!quoteId || !idempotencyKey) {
    throw new HttpsError("invalid-argument", "quoteId and idempotencyKey are required.");
  }

  const quoteRef = db.collection("quotes").doc(quoteId);

  return db.runTransaction(async (tx) => {
    const quoteSnap = await tx.get(quoteRef);
    if (!quoteSnap.exists) {
      throw new HttpsError("not-found", "Quote not found.");
    }
    const quote = quoteSnap.data()!;

    if (Date.now() > quote.expiresAt) {
      throw new HttpsError("deadline-exceeded", "Order quote has expired. Please refresh cart.");
    }

    const ordersColl = db
      .collection("organizations")
      .doc(quote.orgId)
      .collection("restaurants")
      .doc(quote.restaurantId)
      .collection("branches")
      .doc(quote.branchId)
      .collection("orders");

    // Idempotency check
    const existing = await tx.get(
      ordersColl.where("idempotencyKey", "==", idempotencyKey).limit(1)
    );
    if (!existing.empty) {
      return { orderId: existing.docs[0].id, deduplicated: true };
    }

    if (quote.consumed) {
      throw new HttpsError("already-exists", "Quote has already been used.");
    }

    const now = Date.now();
    const orderRef = ordersColl.doc();
    tx.set(orderRef, {
      id: orderRef.id,
      idempotencyKey,
      tableToken: quote.tableToken,
      items: quote.items,
      subtotalPaise: quote.subtotalPaise,
      gstPaise: quote.gstPaise,
      serviceChargePaise: quote.serviceChargePaise,
      totalPaise: quote.totalPaise,
      status: "new",
      paymentStatus: "unpaid",
      createdAt: now,
      updatedAt: now,
    });

    // Split station KDS tickets
    const kdsColl = ordersColl.parent!.collection("kdsTickets");
    const byStation = new Map<string, unknown[]>();
    for (const item of quote.items) {
      const list = byStation.get(item.station) || [];
      list.push(item);
      byStation.set(item.station, list);
    }
    for (const [station, stationItems] of byStation.entries()) {
      const kdsRef = kdsColl.doc();
      tx.set(kdsRef, {
        id: kdsRef.id,
        orderId: orderRef.id,
        station,
        status: "new",
        items: stationItems,
        createdAt: now,
        updatedAt: now,
      });
    }

    tx.update(quoteRef, { consumed: true, orderId: orderRef.id });
    return { orderId: orderRef.id, deduplicated: false };
  });
});

/**
 * Staff/KDS ticket status transition with independent role verification.
 */
export const transitionOrderStatus = onCall(async (request) => {
  const { orgId, restaurantId, branchId, ticketId, nextStatus } = request.data as {
    orgId: string;
    restaurantId: string;
    branchId: string;
    ticketId: string;
    nextStatus: string;
  };

  const authInfo = await assertOrgMemberRole(request.auth?.uid, orgId, [
    "owner",
    "manager",
    "chef",
    "waiter",
    "runner",
  ]);

  const validStatuses = ["new", "accepted", "preparing", "ready", "out_for_table", "served", "cancelled"];
  if (!validStatuses.includes(nextStatus)) {
    throw new HttpsError("invalid-argument", "Invalid ticket status.");
  }

  const ticketRef = db
    .collection("organizations")
    .doc(orgId)
    .collection("restaurants")
    .doc(restaurantId)
    .collection("branches")
    .doc(branchId)
    .collection("kdsTickets")
    .doc(ticketId);

  await ticketRef.update({ status: nextStatus, updatedAt: Date.now() });

  await writeAuditLog({
    orgId,
    actorUid: authInfo.uid,
    action: "KDS_TICKET_TRANSITION",
    resourceType: "kdsTicket",
    resourceId: ticketId,
    details: { nextStatus },
  });

  return { success: true, ticketId, status: nextStatus };
});
