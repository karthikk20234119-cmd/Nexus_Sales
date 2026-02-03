import { get, set, del, keys } from "idb-keyval";
import type { Product, Customer, Category, Brand } from "@/types/database";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

// Cache keys
const CACHE_KEYS = {
  PRODUCTS: "offline_products",
  CUSTOMERS: "offline_customers",
  CATEGORIES: "offline_categories",
  BRANDS: "offline_brands",
  PENDING_ORDERS: "offline_pending_orders",
  LAST_SYNC: "offline_last_sync",
  SYNC_CONFLICTS: "offline_sync_conflicts",
} as const;

// Types for offline data
export interface OfflineOrder {
  id: string;
  customer_id: string;
  sales_rep_id: string;
  items: Array<{
    product_id: string;
    quantity: number;
    unit_price: number;
    discount_pct: number;
  }>;
  notes?: string;
  created_at: string;
  synced: boolean;
  sync_attempts: number;
  last_sync_error?: string;
}

export interface SyncConflict {
  id: string;
  order_id: string;
  local_data: OfflineOrder;
  server_data?: any;
  conflict_type: "duplicate" | "modified" | "deleted";
  created_at: string;
  resolved: boolean;
}

// Cache management functions
export const offlineCache = {
  // Products
  async cacheProducts(): Promise<void> {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true);

      if (error) throw error;
      await set(CACHE_KEYS.PRODUCTS, data || []);
      console.log(`Cached ${data?.length || 0} products`);
    } catch (err) {
      console.error("Failed to cache products:", err);
    }
  },

  async getProducts(): Promise<Product[]> {
    return (await get(CACHE_KEYS.PRODUCTS)) || [];
  },

  // Categories
  async cacheCategories(): Promise<void> {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true);

      if (error) throw error;
      await set(CACHE_KEYS.CATEGORIES, data || []);
    } catch (err) {
      console.error("Failed to cache categories:", err);
    }
  },

  async getCategories(): Promise<Category[]> {
    return (await get(CACHE_KEYS.CATEGORIES)) || [];
  },

  // Brands
  async cacheBrands(): Promise<void> {
    try {
      const { data, error } = await supabase
        .from("brands")
        .select("*")
        .eq("is_active", true);

      if (error) throw error;
      await set(CACHE_KEYS.BRANDS, data || []);
    } catch (err) {
      console.error("Failed to cache brands:", err);
    }
  },

  async getBrands(): Promise<Brand[]> {
    return (await get(CACHE_KEYS.BRANDS)) || [];
  },

  // Customers
  async cacheCustomers(): Promise<void> {
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("status", "active");

      if (error) throw error;
      await set(CACHE_KEYS.CUSTOMERS, data || []);
    } catch (err) {
      console.error("Failed to cache customers:", err);
    }
  },

  async getCustomers(): Promise<Customer[]> {
    return (await get(CACHE_KEYS.CUSTOMERS)) || [];
  },

  // Pending orders (for offline queue)
  async addPendingOrder(order: OfflineOrder): Promise<void> {
    const pending = await this.getPendingOrders();
    pending.push({ ...order, sync_attempts: 0, synced: false });
    await set(CACHE_KEYS.PENDING_ORDERS, pending);
  },

  async getPendingOrders(): Promise<OfflineOrder[]> {
    return (await get(CACHE_KEYS.PENDING_ORDERS)) || [];
  },

  async getUnsyncedOrders(): Promise<OfflineOrder[]> {
    const orders = await this.getPendingOrders();
    return orders.filter((o) => !o.synced);
  },

  async removePendingOrder(orderId: string): Promise<void> {
    const pending = await this.getPendingOrders();
    const filtered = pending.filter((o) => o.id !== orderId);
    await set(CACHE_KEYS.PENDING_ORDERS, filtered);
  },

  async markOrderSynced(orderId: string): Promise<void> {
    const pending = await this.getPendingOrders();
    const updated = pending.map((o) =>
      o.id === orderId ? { ...o, synced: true } : o,
    );
    await set(CACHE_KEYS.PENDING_ORDERS, updated);
  },

  async updateOrderSyncError(orderId: string, error: string): Promise<void> {
    const pending = await this.getPendingOrders();
    const updated = pending.map((o) =>
      o.id === orderId
        ? {
            ...o,
            sync_attempts: (o.sync_attempts || 0) + 1,
            last_sync_error: error,
          }
        : o,
    );
    await set(CACHE_KEYS.PENDING_ORDERS, updated);
  },

  // Sync conflicts management
  async addSyncConflict(
    conflict: Omit<SyncConflict, "id" | "created_at" | "resolved">,
  ): Promise<void> {
    const conflicts = await this.getSyncConflicts();
    conflicts.push({
      ...conflict,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      resolved: false,
    });
    await set(CACHE_KEYS.SYNC_CONFLICTS, conflicts);
  },

  async getSyncConflicts(): Promise<SyncConflict[]> {
    return (await get(CACHE_KEYS.SYNC_CONFLICTS)) || [];
  },

  async getUnresolvedConflicts(): Promise<SyncConflict[]> {
    const conflicts = await this.getSyncConflicts();
    return conflicts.filter((c) => !c.resolved);
  },

  async resolveConflict(
    conflictId: string,
    resolution: "keep_local" | "keep_server" | "discard",
  ): Promise<void> {
    const conflicts = await this.getSyncConflicts();
    const conflict = conflicts.find((c) => c.id === conflictId);

    if (!conflict) return;

    if (resolution === "keep_local") {
      // Re-queue the local order for sync
      await this.addPendingOrder(conflict.local_data);
    } else if (resolution === "discard") {
      // Just mark as resolved, data will be discarded
    }
    // "keep_server" means we do nothing, server data is already there

    // Mark conflict as resolved
    const updated = conflicts.map((c) =>
      c.id === conflictId ? { ...c, resolved: true } : c,
    );
    await set(CACHE_KEYS.SYNC_CONFLICTS, updated);
  },

  // Sync all data
  async syncAll(): Promise<void> {
    console.log("Starting offline cache sync...");
    await Promise.all([
      this.cacheProducts(),
      this.cacheCategories(),
      this.cacheBrands(),
      this.cacheCustomers(),
    ]);
    await set(CACHE_KEYS.LAST_SYNC, new Date().toISOString());
    console.log("Offline cache sync complete");
  },

  async getLastSyncTime(): Promise<string | null> {
    return await get(CACHE_KEYS.LAST_SYNC);
  },

  // Clear all cached data
  async clearAll(): Promise<void> {
    await Promise.all(Object.values(CACHE_KEYS).map((key) => del(key)));
  },
};

// Sync worker for offline orders
export const syncWorker = {
  isRunning: false,

  async syncOfflineOrders(): Promise<{ synced: number; failed: number }> {
    if (this.isRunning) {
      console.log("[SyncWorker] Already running, skipping...");
      return { synced: 0, failed: 0 };
    }

    if (!navigator.onLine) {
      console.log("[SyncWorker] Offline, skipping sync");
      return { synced: 0, failed: 0 };
    }

    this.isRunning = true;
    let synced = 0;
    let failed = 0;

    try {
      const pendingOrders = await offlineCache.getUnsyncedOrders();
      console.log(`[SyncWorker] Found ${pendingOrders.length} orders to sync`);

      for (const order of pendingOrders) {
        // Skip orders that have failed too many times
        if (order.sync_attempts >= 5) {
          console.log(
            `[SyncWorker] Skipping order ${order.id} - too many attempts`,
          );
          continue;
        }

        try {
          // Check if order already exists (conflict detection)
          const { data: existingOrder } = await supabase
            .from("orders")
            .select("id")
            .eq("id", order.id)
            .single();

          if (existingOrder) {
            // Order already exists - create conflict
            await offlineCache.addSyncConflict({
              order_id: order.id,
              local_data: order,
              server_data: existingOrder,
              conflict_type: "duplicate",
            });
            await offlineCache.markOrderSynced(order.id);
            failed++;
            continue;
          }

          // Create the order
          const grandTotal = order.items.reduce(
            (sum, item) =>
              sum +
              item.unit_price * item.quantity * (1 - item.discount_pct / 100),
            0,
          );

          const { error: orderError } = await supabase.from("orders").insert({
            customer_id: order.customer_id,
            sales_rep_id: order.sales_rep_id,
            status: "submitted",
            notes: order.notes,
            grand_total: grandTotal,
            subtotal: grandTotal,
            created_at: order.created_at,
          });

          if (orderError) throw orderError;

          // Get products info for order items
          const productIds = order.items.map((item) => item.product_id);
          const cachedProducts = await offlineCache.getProducts();
          const productMap = new Map(cachedProducts.map((p) => [p.id, p]));

          // Insert order items with required fields
          const { error: itemsError } = await supabase
            .from("order_items")
            .insert(
              order.items.map((item) => {
                const product = productMap.get(item.product_id);
                return {
                  order_id: order.id,
                  product_id: item.product_id,
                  product_name: product?.name || "Unknown Product",
                  product_sku: product?.sku || "UNKNOWN",
                  quantity: item.quantity,
                  unit_price: item.unit_price,
                  discount_pct: item.discount_pct,
                  line_total:
                    item.unit_price *
                    item.quantity *
                    (1 - item.discount_pct / 100),
                };
              }),
            );

          if (itemsError) throw itemsError;

          await offlineCache.markOrderSynced(order.id);
          synced++;
          console.log(`[SyncWorker] Synced order ${order.id}`);
        } catch (err: any) {
          console.error(`[SyncWorker] Failed to sync order ${order.id}:`, err);
          await offlineCache.updateOrderSyncError(order.id, err.message);
          failed++;
        }
      }

      if (synced > 0) {
        toast.success(`Synced ${synced} offline order${synced > 1 ? "s" : ""}`);
      }
      if (failed > 0) {
        toast.error(`Failed to sync ${failed} order${failed > 1 ? "s" : ""}`);
      }
    } catch (err) {
      console.error("[SyncWorker] Sync failed:", err);
    } finally {
      this.isRunning = false;
    }

    return { synced, failed };
  },

  // Start periodic sync
  startPeriodicSync(intervalMs: number = 30000): () => void {
    console.log("[SyncWorker] Starting periodic sync...");

    // Initial sync
    this.syncOfflineOrders();

    // Periodic sync
    const intervalId = setInterval(() => {
      if (navigator.onLine) {
        this.syncOfflineOrders();
      }
    }, intervalMs);

    // Return cleanup function
    return () => clearInterval(intervalId);
  },
};

// Initialize offline caching on app load
export async function initOfflineCache(): Promise<void> {
  // Only sync if online
  if (navigator.onLine) {
    const lastSync = await offlineCache.getLastSyncTime();
    const hoursSinceSync = lastSync
      ? (Date.now() - new Date(lastSync).getTime()) / (1000 * 60 * 60)
      : Infinity;

    // Sync if never synced or last sync was more than 1 hour ago
    if (hoursSinceSync > 1) {
      await offlineCache.syncAll();
    }
  }

  // Listen for online/offline events
  window.addEventListener("online", () => {
    console.log("Back online - syncing data");
    toast.success("Back online! Syncing data...");
    offlineCache.syncAll();
    syncWorker.syncOfflineOrders();
  });

  window.addEventListener("offline", () => {
    console.log("Went offline");
    toast.warning("You are offline. Changes will be saved locally.");
  });

  // Start periodic sync for orders
  syncWorker.startPeriodicSync(30000); // Every 30 seconds

  // Listen for service worker messages
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data?.type === "SYNC_ORDERS") {
        syncWorker.syncOfflineOrders();
      }
    });
  }
}

// Register service worker
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) {
    console.log("Service Worker not supported");
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });

    console.log("Service Worker registered:", registration);

    // Request background sync permission
    if ("sync" in registration) {
      try {
        await (registration as any).sync.register("sync-orders");
      } catch (err) {
        console.log("Background sync not available");
      }
    }

    return registration;
  } catch (err) {
    console.error("Service Worker registration failed:", err);
    return null;
  }
}
