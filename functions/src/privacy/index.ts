import { onCall, HttpsError } from "firebase-functions/v2/https";
import { db } from "../shared/auth";

export const submitDataRequest = onCall(async (request) => {
  const { name, email, category, details } = request.data as {
    name: string;
    email: string;
    category: "export" | "delete" | "rectify" | "optout";
    details: string;
  };

  if (!name || !email || !category) {
    throw new HttpsError("invalid-argument", "Name, email, and request category are required.");
  }

  const ref = await db.collection("dataRequests").add({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    category,
    details: (details || "").trim(),
    status: "pending_verification",
    createdAt: Date.now(),
  });

  return { requestId: ref.id, status: "pending_verification" };
});
