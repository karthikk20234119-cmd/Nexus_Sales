import { get, set } from "idb-keyval";
import { supabase } from "@/lib/supabase";
import { v4 as uuidv4 } from "uuid";

// Offline order structure
export interface OfflineOrderItem {
  product_id: string;
  product_name: string;
  product_sku: string;
  quantity: number;
  unit_price: number;
  discount_pct: number;
  vat_rate: number;
  line_total: number;
}

export interface OfflineOrder {
  id: string;
  customer_id: string;
  customer_name: string;
  items: OfflineOrderItem[];
  subtotal: number;
  discount_pct: number;
  discount_amount: number;
  vat_amount: number;
  grand_total: number;
  vat_method: "inclusive" | "exclusive";
  notes?: string;
  signature_url?: string;
  lat?: number;
  lng?: number;
  created_at: string;
  synced: boolean;
  sync_error?: string;
}

const QUEUE_KEY = "offline_order_queue";

export const offlineOrderQueue = {
  /**
   * Add an order to the offline queue
   */
  async addOrder(
    order: Omit<OfflineOrder, "id" | "created_at" | "synced">,
  ): Promise<string> {
    const orderId = uuidv4();
    const newOrder: OfflineOrder = {
      ...order,
      id: orderId,
      created_at: new Date().toISOString(),
      synced: false,
    };

    const queue = await this.getQueue();
    queue.push(newOrder);
    await set(QUEUE_KEY, queue);

    // Try to sync immediately if online
    if (navigator.onLine) {
      this.syncOrders();
    }

    return orderId;
  },

  /**
   * Get all orders in the queue
   */
  async getQueue(): Promise<OfflineOrder[]> {
    return (await get(QUEUE_KEY)) || [];
  },

  /**
   * Get pending (unsynced) orders
   */
  async getPendingOrders(): Promise<OfflineOrder[]> {
    const queue = await this.getQueue();
    return queue.filter((o) => !o.synced);
  },

  /**
   * Mark an order as synced
   */
  async markSynced(orderId: string, serverOrderId?: string): Promise<void> {
    const queue = await this.getQueue();
    const updated = queue.map((o) =>
      o.id === orderId ? { ...o, synced: true } : o,
    );
    await set(QUEUE_KEY, updated);
  },

  /**
   * Update order with sync error
   */
  async markSyncError(orderId: string, error: string): Promise<void> {
    const queue = await this.getQueue();
    const updated = queue.map((o) =>
      o.id === orderId ? { ...o, sync_error: error } : o,
    );
    await set(QUEUE_KEY, updated);
  },

  /**
   * Remove an order from the queue
   */
  async removeOrder(orderId: string): Promise<void> {
    const queue = await this.getQueue();
    const filtered = queue.filter((o) => o.id !== orderId);
    await set(QUEUE_KEY, filtered);
  },

  /**
   * Clear all synced orders from the queue
   */
  async clearSynced(): Promise<void> {
    const queue = await this.getQueue();
    const pending = queue.filter((o) => !o.synced);
    await set(QUEUE_KEY, pending);
  },

  /**
   * Sync all pending orders to the server
   */
  async syncOrders(): Promise<{ synced: number; failed: number }> {
    const pending = await this.getPendingOrders();
    let synced = 0;
    let failed = 0;

    for (const order of pending) {
      try {
        // Get current user
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        // Generate order number
        const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;

        // Create order in database
        const { data: createdOrder, error: orderError } = await supabase
          .from("orders")
          .insert({
            order_number: orderNumber,
            customer_id: order.customer_id,
            sales_rep_id: user.id,
            subtotal: order.subtotal,
            discount_pct: order.discount_pct,
            discount_amount: order.discount_amount,
            vat_amount: order.vat_amount,
            grand_total: order.grand_total,
            vat_method: order.vat_method,
            notes: order.notes || null,
            signature_url: order.signature_url || null,
            lat: order.lat || null,
            lng: order.lng || null,
            status: "submitted",
            is_synced: true,
          })
          .select()
          .single();

        if (orderError) throw orderError;

        // Create order items
        const orderItems = order.items.map((item) => ({
          order_id: createdOrder.id,
          product_id: item.product_id,
          product_name: item.product_name,
          product_sku: item.product_sku,
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount_pct: item.discount_pct,
          vat_rate: item.vat_rate,
          line_total: item.line_total,
        }));

        const { error: itemsError } = await supabase
          .from("order_items")
          .insert(orderItems);

        if (itemsError) throw itemsError;

        await this.markSynced(order.id, createdOrder.id);
        synced++;
      } catch (err: any) {
        console.error("Order sync error:", err);
        await this.markSyncError(order.id, err.message || "Sync failed");
        failed++;
      }
    }

    return { synced, failed };
  },
};

// Initialize sync listener
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    console.log("Back online - syncing pending orders");
    offlineOrderQueue.syncOrders().then(({ synced, failed }) => {
      console.log(`Synced ${synced} orders, ${failed} failed`);
    });
  });
}
