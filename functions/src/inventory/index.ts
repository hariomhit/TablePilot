import { onCall, HttpsError } from "firebase-functions/v2/https";
import { db, assertOrgMemberRole, writeAuditLog } from "../shared/auth";
import { assertIntegerPaise } from "../shared/money";

/**
 * Approves a reviewed supplier invoice, records versioned cost observations,
 * and computes 30-day cost deltas excluding the current observation.
 */
export const approveReviewedInvoice = onCall(async (request) => {
  const { orgId, restaurantId, invoiceId } = request.data as {
    orgId: string;
    restaurantId: string;
    invoiceId: string;
  };

  const authInfo = await assertOrgMemberRole(request.auth?.uid, orgId, [
    "owner",
    "manager",
  ]);

  const restRef = db
    .collection("organizations")
    .doc(orgId)
    .collection("restaurants")
    .doc(restaurantId);
  const invRef = restRef.collection("invoices").doc(invoiceId);

  const invSnap = await invRef.get();
  if (!invSnap.exists) {
    throw new HttpsError("not-found", "Invoice not found.");
  }

  const inv = invSnap.data()!;
  if (inv.status === "approved") {
    return { success: true, alreadyApproved: true };
  }

  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
  const deltaSummaries: Record<string, unknown>[] = [];

  for (const item of inv.items || []) {
    if (!item.matchedIngredientId) continue;
    const ratePaise = assertIntegerPaise(item.unitRatePaise, "unitRatePaise");

    const obsColl = restRef.collection("costObservations");
    const histSnap = await obsColl
      .where("ingredientId", "==", item.matchedIngredientId)
      .where("observedAt", ">=", thirtyDaysAgo)
      .get();

    const priorRates = histSnap.docs
      .map((d) => d.data().unitCostPaise as number)
      .filter((r) => typeof r === "number" && r > 0);

    let deltaPercent: number | null = null;
    let status = "insufficient_history";

    if (priorRates.length > 0) {
      const avg = Math.round(
        priorRates.reduce((a, b) => a + b, 0) / priorRates.length
      );
      if (avg > 0) {
        deltaPercent = Math.round(((ratePaise - avg) / avg) * 1000) / 10;
        status = "computed";
      }
    }

    await obsColl.add({
      ingredientId: item.matchedIngredientId,
      invoiceId,
      unitCostPaise: ratePaise,
      observedAt: now,
      verifiedByUid: authInfo.uid,
    });

    await restRef
      .collection("ingredients")
      .doc(item.matchedIngredientId)
      .update({
        currentUnitCostPaise: ratePaise,
        costConfirmed: true,
        updatedAt: now,
      });

    deltaSummaries.push({
      ingredientId: item.matchedIngredientId,
      status,
      deltaPercent,
    });
  }

  await invRef.update({
    status: "approved",
    reviewedByUid: authInfo.uid,
    reviewedAt: now,
  });

  await writeAuditLog({
    orgId,
    actorUid: authInfo.uid,
    action: "INVOICE_REVIEW_APPROVED",
    resourceType: "invoice",
    resourceId: invoiceId,
    details: { deltaSummaries },
  });

  return { success: true, deltaSummaries };
});
