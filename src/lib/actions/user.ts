"use server";

import { getIsAdmin } from "@/lib/admin-auth";

export async function isAdmin() {
  try {
    return getIsAdmin();
  } catch {
    return false;
  }
}
