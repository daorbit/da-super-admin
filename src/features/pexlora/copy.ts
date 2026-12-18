import type { PxCounts } from "@/features/pexlora/types";

export const PX_ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "super_admin", label: "Super admin" },
];

export const pexloraCopy = {
  usageTitle: "Usage today",
  usageDescription: "Counts reset every day at midnight UTC.",
  usageReset: (email: string) => `${email} gets their full daily allowance back straight away.`,
  historyTitle: "Overall usage",
  historyDescription: "Files and Orbit AI requests used over time. Resetting today's usage doesn't change this.",
  historyEmpty: "No usage in this period.",
  historyDaysShown: (shown: number, total: number) => `Showing the ${shown} most recent of ${total} active days.`,
  filesTitle: "File activity",
  filesDescription: "File types, tools and sizes while signed in, kept for 90 days. File names and contents are never collected, so there's no preview.",
  filesEmpty: "No file activity recorded in this period. Recording started on 18 December 2026.",
  filesShown: (shown: number, total: number) => `Showing the ${shown} most recent of ${total} runs.`,
  limitsTitle: "Daily limits",
  limitsDescription: (free: PxCounts, pro: PxCounts) =>
    `Leave a field empty to use the default: ${free.files} files and ${free.ai} Orbit AI requests a day, or ${pro.files} and ${pro.ai} while Pro is active. Custom limits override Pro.`,
  roleTitle: "Role",
  roleDescription: "Super admins can open Pexlora's own admin area, have no daily limits and can manage every user.",
  ownerLocked: "The owner's role is fixed.",
  planTitle: "Plan & purchases",
  planDescription: "Pro status, the perks it unlocks, and every Razorpay order this user created.",
  deleteTitle: "Delete account",
  deleteDescription: "Permanently deletes this account and its usage counters. This can't be undone.",
  deleteLocked: "The owner and super admins can't be deleted.",
};
