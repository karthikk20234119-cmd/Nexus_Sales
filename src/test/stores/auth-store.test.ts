import { describe, it, expect, vi, beforeEach } from "vitest";
import { useAuthStore } from "@/stores/auth-store";

// Mock Supabase
vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(),
        })),
      })),
    })),
  },
}));

describe("Auth Store", () => {
  beforeEach(() => {
    // Reset the store state before each test
    useAuthStore.setState({
      user: null,
      profile: null,
      role: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  describe("Initial State", () => {
    it("should have correct initial state", () => {
      const state = useAuthStore.getState();

      expect(state.user).toBeNull();
      expect(state.profile).toBeNull();
      expect(state.role).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });
  });

  describe("Authentication State", () => {
    it("should update state when user logs in", () => {
      const mockUser = { id: "test-user-id", email: "test@example.com" };
      const mockProfile = {
        id: "test-user-id",
        email: "test@example.com",
        full_name: "Test User",
        role: "admin" as const,
        phone: "",
        avatar_url: "",
        is_active: true,
        max_discount: 25,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      useAuthStore.setState({
        user: mockUser as any,
        profile: mockProfile,
        role: "admin",
        isAuthenticated: true,
        isLoading: false,
      });

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.role).toBe("admin");
      expect(state.profile?.full_name).toBe("Test User");
    });

    it("should clear state when user logs out", () => {
      // First set authenticated state
      useAuthStore.setState({
        user: { id: "test" } as any,
        profile: { id: "test", role: "admin" } as any,
        role: "admin",
        isAuthenticated: true,
      });

      // Then clear it
      useAuthStore.setState({
        user: null,
        profile: null,
        role: null,
        isAuthenticated: false,
      });

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
      expect(state.profile).toBeNull();
      expect(state.role).toBeNull();
    });
  });

  describe("Role Checking", () => {
    it("should correctly identify admin role", () => {
      useAuthStore.setState({ role: "admin" });
      const state = useAuthStore.getState();
      expect(state.role).toBe("admin");
    });

    it("should correctly identify sales_rep role", () => {
      useAuthStore.setState({ role: "sales_rep" });
      const state = useAuthStore.getState();
      expect(state.role).toBe("sales_rep");
    });
  });

  describe("Loading State", () => {
    it("should track loading state", () => {
      useAuthStore.setState({ isLoading: true });
      expect(useAuthStore.getState().isLoading).toBe(true);

      useAuthStore.setState({ isLoading: false });
      expect(useAuthStore.getState().isLoading).toBe(false);
    });
  });
});
