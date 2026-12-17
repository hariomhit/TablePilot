import { onCall, onRequest, HttpsError } from "firebase-functions/v2/https";
import { assertOrgMemberRole } from "./shared/auth";

export {
  resolveTableToken,
  createOrderQuote,
  submitOrderFromQuote,
  transitionOrderStatus,
} from "./orders";
export { handlePaymentWebhook, issueAuthorizedRefund } from "./payments";
export { approveReviewedInvoice } from "./inventory";
export { redeemLoyaltyReward } from "./loyalty";
export { submitDataRequest } from "./privacy";

/**
 * Health check & environment status function.
 */
export const healthCheck = onRequest({ cors: true }, (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "TablePilot Cloud Functions (2nd Gen)",
    timestamp: new Date().toISOString(),
    emulator: process.env.FUNCTIONS_EMULATOR === "true",
  });
});

/**
 * Foundation Tenant Authorization Verifier
 */
export const verifyTenantAccess = onCall(async (request) => {
  const { orgId, requiredRole } = request.data as {
    orgId: string;
    requiredRole?: "owner" | "manager" | "chef" | "waiter" | "runner" | "cashier";
  };

  if (!orgId) {
    throw new HttpsError("invalid-argument", "Organization ID is required.");
  }

  const info = await assertOrgMemberRole(
    request.auth?.uid,
    orgId,
    requiredRole ? [requiredRole] : undefined
  );

  return {
    authorized: true,
    uid: info.uid,
    orgId,
    role: info.role,
  };
});
