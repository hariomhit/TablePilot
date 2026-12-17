import { onCall, HttpsError } from "firebase-functions/v2/https";
import { db, assertOrgMemberRole, writeAuditLog } from "../shared/auth";

/**
 * Concurrency-safe, single-use reward redemption.
 */
export const redeemLoyaltyReward = onCall(async (request) => {
  const { orgId, restaurantId, loyaltyAccountId, rewardId } = request.data as {
    orgId: string;
    restaurantId: string;
    loyaltyAccountId: string;
    rewardId: string;
  };

  const authInfo = await assertOrgMemberRole(request.auth?.uid, orgId, [
    "owner",
    "manager",
    "cashier",
  ]);

  const rewardRef = db
    .collection("organizations")
    .doc(orgId)
    .collection("restaurants")
    .doc(restaurantId)
    .collection("loyaltyAccounts")
    .doc(loyaltyAccountId)
    .collection("rewards")
    .doc(rewardId);

  const now = Date.now();

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(rewardRef);
    if (!snap.exists) {
      throw new HttpsError("not-found", "Reward voucher not found.");
    }
    const reward = snap.data()!;
    if (reward.redeemed === true) {
      throw new HttpsError("failed-precondition", "Reward already redeemed.");
    }
    if (now > reward.expiresAt) {
      throw new HttpsError("failed-precondition", "Reward has expired.");
    }

    tx.update(rewardRef, {
      redeemed: true,
      redeemedAt: now,
      redeemedByUid: authInfo.uid,
    });
  });

  await writeAuditLog({
    orgId,
    actorUid: authInfo.uid,
    action: "LOYALTY_REWARD_REDEEMED",
    resourceType: "reward",
    resourceId: rewardId,
    details: { loyaltyAccountId },
  });

  return { success: true, rewardId };
});
