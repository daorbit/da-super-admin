import "server-only";
import type { PxFileActivity, PxReviewFilter, PxReviewPage, PxUsageHistory, PxUserPage, PxUserProfile } from "@/features/pexlora/types";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { PEXLORA_KEY, productAdmin } from "@/server/connectors/product-admin";

export const loadPxUsers = (admin: CurrentAdmin, query: { q?: string; page?: number }) =>
  productAdmin<PxUserPage>(PEXLORA_KEY, admin, { scope: "users:read", path: "/users", query });

export const loadPxUser = (admin: CurrentAdmin, id: string) =>
  productAdmin<PxUserProfile>(PEXLORA_KEY, admin, { scope: "users:read", path: `/users/${encodeURIComponent(id)}` });

export const loadPxUsage = (admin: CurrentAdmin, id: string, query: { from?: string }) =>
  productAdmin<PxUsageHistory>(PEXLORA_KEY, admin, { scope: "users:read", path: `/users/${encodeURIComponent(id)}/usage`, query });

export const loadPxFiles = (admin: CurrentAdmin, id: string, query: { from?: string }) =>
  productAdmin<PxFileActivity>(PEXLORA_KEY, admin, { scope: "users:read", path: `/users/${encodeURIComponent(id)}/files`, query });

export const loadPxReviews = (admin: CurrentAdmin, query: { filter: PxReviewFilter; page?: number }) =>
  productAdmin<PxReviewPage>(PEXLORA_KEY, admin, { scope: "users:read", path: "/reviews", query });
