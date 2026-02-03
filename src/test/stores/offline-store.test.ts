import { describe, it, expect, vi, beforeEach } from "vitest";
import { offlineCache, syncWorker } from "@/stores/offline-store";

// Mock idb-keyval
const mockStore: Record<string, any> = {};

vi.mock("idb-keyval", () => ({
  get: vi.fn((key: string) => Promise.resolve(mockStore[key])),
  set: vi.fn((key: string, value: any) => {
    mockStore[key] = value;
    return Promise.resolve();
  }),
  del: vi.fn((key: string) => {
    delete mockStore[key];
    return Promise.resolve();
  }),
  keys: vi.fn(() => Promise.resolve(Object.keys(mockStore))),
}));

// Mock Supabase
vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
      insert: vi.fn(() => Promise.resolve({ error: null })),
    })),
  },
}));

// Mock sonner
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
  },
}));

describe("Offline Cache", () => {
  beforeEach(() => {
    // Clear mock store
    Object.keys(mockStore).forEach((key) => delete mockStore[key]);
    vi.clearAllMocks();
  });

  describe("Products Cache", () => {
    it("should return empty array when no products cached", async () => {
      const products = await offlineCache.getProducts();
      expect(products).toEqual([]);
    });

    it("should return cached products", async () => {
      const mockProducts = [
        { id: "1", name: "Product 1" },
        { id: "2", name: "Product 2" },
      ];
      mockStore["offline_products"] = mockProducts;

      const products = await offlineCache.getProducts();
      expect(products).toEqual(mockProducts);
    });
  });

  describe("Customers Cache", () => {
    it("should return empty array when no customers cached", async () => {
      const customers = await offlineCache.getCustomers();
      expect(customers).toEqual([]);
    });

    it("should return cached customers", async () => {
      const mockCustomers = [
        { id: "1", business_name: "Customer 1" },
        { id: "2", business_name: "Customer 2" },
      ];
      mockStore["offline_customers"] = mockCustomers;

      const customers = await offlineCache.getCustomers();
      expect(customers).toEqual(mockCustomers);
    });
  });

  describe("Pending Orders", () => {
    it("should return empty array when no pending orders", async () => {
      const orders = await offlineCache.getPendingOrders();
      expect(orders).toEqual([]);
    });

    it("should add pending order", async () => {
      const mockOrder = {
        id: "order-1",
        customer_id: "customer-1",
        sales_rep_id: "rep-1",
        items: [
          {
            product_id: "prod-1",
            quantity: 2,
            unit_price: 100,
            discount_pct: 0,
          },
        ],
        created_at: new Date().toISOString(),
        synced: false,
        sync_attempts: 0,
      };

      await offlineCache.addPendingOrder(mockOrder);

      const orders = await offlineCache.getPendingOrders();
      expect(orders).toHaveLength(1);
      expect(orders[0].id).toBe("order-1");
    });

    it("should mark order as synced", async () => {
      mockStore["offline_pending_orders"] = [
        { id: "order-1", synced: false },
        { id: "order-2", synced: false },
      ];

      await offlineCache.markOrderSynced("order-1");

      const orders = await offlineCache.getPendingOrders();
      const order1 = orders.find((o: any) => o.id === "order-1");
      expect(order1.synced).toBe(true);
    });

    it("should get unsynced orders only", async () => {
      mockStore["offline_pending_orders"] = [
        { id: "order-1", synced: true },
        { id: "order-2", synced: false },
        { id: "order-3", synced: false },
      ];

      const unsynced = await offlineCache.getUnsyncedOrders();
      expect(unsynced).toHaveLength(2);
    });

    it("should remove pending order", async () => {
      mockStore["offline_pending_orders"] = [
        { id: "order-1" },
        { id: "order-2" },
      ];

      await offlineCache.removePendingOrder("order-1");

      const orders = await offlineCache.getPendingOrders();
      expect(orders).toHaveLength(1);
      expect(orders[0].id).toBe("order-2");
    });
  });

  describe("Sync Conflicts", () => {
    it("should return empty array when no conflicts", async () => {
      const conflicts = await offlineCache.getSyncConflicts();
      expect(conflicts).toEqual([]);
    });

    it("should add sync conflict", async () => {
      const mockConflict = {
        order_id: "order-1",
        local_data: { id: "order-1" } as any,
        conflict_type: "duplicate" as const,
      };

      await offlineCache.addSyncConflict(mockConflict);

      const conflicts = await offlineCache.getSyncConflicts();
      expect(conflicts).toHaveLength(1);
      expect(conflicts[0].order_id).toBe("order-1");
      expect(conflicts[0].resolved).toBe(false);
    });

    it("should get unresolved conflicts only", async () => {
      mockStore["offline_sync_conflicts"] = [
        { id: "1", resolved: true },
        { id: "2", resolved: false },
        { id: "3", resolved: false },
      ];

      const unresolved = await offlineCache.getUnresolvedConflicts();
      expect(unresolved).toHaveLength(2);
    });
  });

  describe("Last Sync Time", () => {
    it("should return undefined when never synced", async () => {
      const lastSync = await offlineCache.getLastSyncTime();
      expect(lastSync).toBeUndefined();
    });

    it("should return last sync time when set", async () => {
      const syncTime = "2024-01-15T12:00:00Z";
      mockStore["offline_last_sync"] = syncTime;

      const lastSync = await offlineCache.getLastSyncTime();
      expect(lastSync).toBe(syncTime);
    });
  });
});

describe("Sync Worker", () => {
  beforeEach(() => {
    Object.keys(mockStore).forEach((key) => delete mockStore[key]);
    vi.clearAllMocks();
    syncWorker.isRunning = false;
  });

  it("should not run if already running", async () => {
    syncWorker.isRunning = true;

    const result = await syncWorker.syncOfflineOrders();

    expect(result).toEqual({ synced: 0, failed: 0 });
  });

  it("should skip sync when offline", async () => {
    // Mock navigator.onLine
    Object.defineProperty(navigator, "onLine", {
      value: false,
      writable: true,
    });

    const result = await syncWorker.syncOfflineOrders();

    expect(result).toEqual({ synced: 0, failed: 0 });

    // Reset
    Object.defineProperty(navigator, "onLine", {
      value: true,
      writable: true,
    });
  });
});
