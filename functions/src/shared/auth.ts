import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";

if (getApps().length === 0) {
  initializeApp();
}

export const db = getFirestore();

export type StaffRole =
  | "owner"
  | "manager"
  | "chef"
  | "waiter"
  | "runner"
  | "cashier";

export async function assertOrgMemberRole(
  uid: string | undefined,
  orgId: string,
  allowedRoles?: StaffRole[]
): Promise<{ uid: string; role: string; assignedBranches: string[] }> {
  if (!uid) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }
  if (!orgId) {
    throw new HttpsError("invalid-argument", "orgId is required.");
  }

  const memberSnap = await db
    .collection("organizations")
    .doc(orgId)
    .collection("members")
    .doc(uid)
    .get();

  if (!memberSnap.exists) {
    throw new HttpsError("permission-denied", "Not a member of this organization.");
  }

  const data = memberSnap.data()!;
  if (data.isActive === false) {
    throw new HttpsError("permission-denied", "Membership is inactive or revoked.");
  }

  if (allowedRoles && !allowedRoles.includes(data.role) && data.role !== "owner") {
    throw new HttpsError(
      "permission-denied",
      `Role '${data.role}' is not authorized for this action.`
    );
  }

  return {
    uid,
    role: data.role,
    assignedBranches: Array.isArray(data.assignedBranches)
      ? data.assignedBranches
      : [],
  };
}

export async function writeAuditLog(params: {
  orgId: string;
  actorUid: string;
  action: string;
  resourceType: string;
  resourceId: string;
  details: Record<string, unknown>;
}) {
  await db
    .collection("organizations")
    .doc(params.orgId)
    .collection("restaurants")
    .doc("_org_audit")
    .collection("auditLogs")
    .add({
      orgId: params.orgId,
      actorUid: params.actorUid,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      details: params.details,
      timestamp: Date.now(),
    });
}
