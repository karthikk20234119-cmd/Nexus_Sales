import { supabase } from "@/lib/supabase";
import type { Json } from "@/types/database";

export type AuditAction =
  | "user.login"
  | "user.logout"
  | "user.password_reset"
  | "order.create"
  | "order.approve"
  | "order.reject"
  | "order.cancel"
  | "customer.create"
  | "customer.update"
  | "customer.approve"
  | "product.create"
  | "product.update"
  | "product.delete"
  | "inventory.adjust"
  | "settings.update";

interface AuditLogEntry {
  user_id: string;
  action: AuditAction;
  table_name: string;
  record_id?: string;
  old_data?: Json;
  new_data?: Json;
}

/**
 * Log an audit event to the database
 */
export async function logAuditEvent(entry: AuditLogEntry): Promise<void> {
  try {
    const { error } = await supabase.from("audit_logs").insert({
      user_id: entry.user_id,
      action: entry.action,
      table_name: entry.table_name,
      record_id: entry.record_id || null,
      old_data: entry.old_data || null,
      new_data: entry.new_data || null,
      user_agent: navigator.userAgent,
    });

    if (error) {
      console.error("Audit log error:", error);
    }
  } catch (err) {
    // Silently fail - audit logs should not break the app
    console.error("Audit log error:", err);
  }
}

/**
 * Log user login event
 */
export async function logLogin(userId: string): Promise<void> {
  await logAuditEvent({
    user_id: userId,
    action: "user.login",
    table_name: "auth",
    new_data: { timestamp: new Date().toISOString() },
  });
}

/**
 * Log user logout event
 */
export async function logLogout(userId: string): Promise<void> {
  await logAuditEvent({
    user_id: userId,
    action: "user.logout",
    table_name: "auth",
  });
}

/**
 * Log order creation
 */
export async function logOrderCreate(
  userId: string,
  orderId: string,
  customerId: string,
  total: number,
): Promise<void> {
  await logAuditEvent({
    user_id: userId,
    action: "order.create",
    table_name: "orders",
    record_id: orderId,
    new_data: {
      customer_id: customerId,
      total_amount: total,
    },
  });
}

/**
 * Log order approval
 */
export async function logOrderApprove(
  userId: string,
  orderId: string,
): Promise<void> {
  await logAuditEvent({
    user_id: userId,
    action: "order.approve",
    table_name: "orders",
    record_id: orderId,
  });
}

/**
 * Log inventory adjustment
 */
export async function logInventoryAdjust(
  userId: string,
  productId: string,
  quantity: number,
  reason: string,
): Promise<void> {
  await logAuditEvent({
    user_id: userId,
    action: "inventory.adjust",
    table_name: "products",
    record_id: productId,
    new_data: {
      quantity_change: quantity,
      reason,
    },
  });
}
