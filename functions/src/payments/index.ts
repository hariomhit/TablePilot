import { onCall, onRequest, HttpsError } from "firebase-functions/v2/https";
import * as crypto from "crypto";
import { db, assertOrgMemberRole, writeAuditLog } from "../shared/auth";
import { assertIntegerPaise } from "../shared/money";

/**
 * Verifies hosted payment webhook signatures and protects against replay attacks.
 * Redirects are NEVER treated as proof of payment.
 */
export const handlePaymentWebhook = onRequest(async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).send("Method Not Allowed");
    return;
  }

  const webhookSecret = process.env.PAYMENT_GATEWAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    res.status(503).json({
      error: "Payment webhook secret is not configured in environment.",
      status: "requires_credentials",
    });
    return;
  }

  const signature = req.headers["x-gateway-signature"] as string | undefined;
  const rawBody = JSON.stringify(req.body || {});
  const expectedSig = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (!signature || signature !== expectedSig) {
    res.status(401).json({ error: "Invalid webhook signature." });
    return;
  }

  const { eventId, orgId, restaurantId, branchId, orderId, amountPaise, currency } =
    req.body;

  if (!eventId || !orderId || currency !== "INR") {
    res.status(400).json({ error: "Malformed payment webhook payload." });
    return;
  }

  const eventRef = db.collection("webhookEvents").doc(String(eventId));
  await db.runTransaction(async (tx) => {
    const seen = await tx.get(eventRef);
    if (seen.exists) return; // Replay protection

    const orderRef = db
      .collection("organizations")
      .doc(orgId)
      .collection("restaurants")
      .doc(restaurantId)
      .collection("branches")
      .doc(branchId)
      .collection("orders")
      .doc(orderId);

    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists) return;

    const order = orderSnap.data()!;
    if (order.totalPaise !== assertIntegerPaise(amountPaise, "amountPaise")) {
      throw new Error("Payment amount mismatch against authoritative order total.");
    }

    tx.set(eventRef, { eventId, processedAt: Date.now() });
    tx.update(orderRef, { paymentStatus: "paid", updatedAt: Date.now() });
    tx.set(orderRef.parent.parent!.collection("payments").doc(), {
      orderId,
      amountPaise,
      currency: "INR",
      gatewayEventId: eventId,
      verifiedAt: Date.now(),
    });
  });

  res.status(200).json({ received: true });
});

/**
 * Authorized refund issuance (restricted to Owner, Manager, or Cashier).
 */
export const issueAuthorizedRefund = onCall(async (request) => {
  const { orgId, restaurantId, branchId, orderId, refundPaise, reason } =
    request.data as {
      orgId: string;
      restaurantId: string;
      branchId: string;
      orderId: string;
      refundPaise: number;
      reason: string;
    };

  const authInfo = await assertOrgMemberRole(request.auth?.uid, orgId, [
    "owner",
    "manager",
    "cashier",
  ]);

  if (!reason || reason.trim().length < 5) {
    throw new HttpsError("invalid-argument", "Refund reason is required.");
  }
  const amount = assertIntegerPaise(refundPaise, "refundPaise");

  const orderRef = db
    .collection("organizations")
    .doc(orgId)
    .collection("restaurants")
    .doc(restaurantId)
    .collection("branches")
    .doc(branchId)
    .collection("orders")
    .doc(orderId);

  await db.runTransaction(async (tx) => {
    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists) {
      throw new HttpsError("not-found", "Order not found.");
    }
    const order = orderSnap.data()!;
    if (amount > order.totalPaise) {
      throw new HttpsError("invalid-argument", "Refund cannot exceed order total.");
    }

    const refundRef = orderRef.parent.parent!.collection("refunds").doc();
    tx.set(refundRef, {
      id: refundRef.id,
      orderId,
      amountPaise: amount,
      reason,
      authorizedByUid: authInfo.uid,
      createdAt: Date.now(),
    });
    tx.update(orderRef, { paymentStatus: "refunded", updatedAt: Date.now() });
  });

  await writeAuditLog({
    orgId,
    actorUid: authInfo.uid,
    action: "AUTHORIZED_REFUND_ISSUED",
    resourceType: "order",
    resourceId: orderId,
    details: { refundPaise: amount, reason },
  });

  return { success: true, orderId, refundPaise: amount };
});
