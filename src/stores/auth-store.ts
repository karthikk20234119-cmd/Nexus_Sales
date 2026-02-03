import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Profile, UserRole } from "@/types/database";
import { supabase, getUserProfile } from "@/lib/supabase";
import { logLogin, logLogout } from "@/lib/audit";
import type { User, Session } from "@supabase/supabase-js";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  role: UserRole | null;

  // Actions
  setUser: (user: User | null) => void;
  setProfile: (profile: Profile | null) => void;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;

  // Auth actions
  signIn: (
    email: string,
    password: string,
    rememberMe?: boolean,
  ) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      session: null,
      isLoading: true,
      isAuthenticated: false,
      role: null,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
        }),

      setProfile: (profile) =>
        set({
          profile,
          role: profile?.role as UserRole | null,
        }),

      setSession: (session) => set({ session }),

      setLoading: (isLoading) => set({ isLoading }),

      signIn: async (email, password, rememberMe = false) => {
        try {
          set({ isLoading: true });

          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (error) {
            set({ isLoading: false });
            return { error };
          }

          if (data.user) {
            const profile = await getUserProfile(data.user.id);

            // Check if user is active
            if (!profile.is_active) {
              await supabase.auth.signOut();
              set({ isLoading: false });
              return {
                error: new Error(
                  "Your account has been deactivated. Please contact admin.",
                ),
              };
            }

            set({
              user: data.user,
              session: data.session,
              profile,
              role: profile.role as UserRole,
              isAuthenticated: true,
              isLoading: false,
            });

            // Log login audit event
            logLogin(data.user.id);
          }

          return { error: null };
        } catch (err) {
          set({ isLoading: false });
          return { error: err as Error };
        }
      },

      signOut: async () => {
        const { user } = get();
        if (user) {
          // Log logout audit event before signing out
          await logLogout(user.id);
        }
        await supabase.auth.signOut();
        set({
          user: null,
          profile: null,
          session: null,
          isAuthenticated: false,
          role: null,
        });
      },

      refreshProfile: async () => {
        const { user } = get();
        if (user) {
          const profile = await getUserProfile(user.id);
          set({
            profile,
            role: profile.role as UserRole,
          });
        }
      },

      initialize: async () => {
        try {
          set({ isLoading: true });

          const {
            data: { session },
            error: sessionError,
          } = await supabase.auth.getSession();

          if (sessionError) {
            console.error("Session error:", sessionError);
            set({ isLoading: false, isAuthenticated: false });
            return;
          }

          if (session?.user) {
            try {
              const profile = await getUserProfile(session.user.id);

              set({
                user: session.user,
                session,
                profile,
                role: profile.role as UserRole,
                isAuthenticated: true,
                isLoading: false,
              });
            } catch (profileError) {
              console.error("Profile fetch error:", profileError);
              // User exists but no profile - still set as authenticated
              set({
                user: session.user,
                session,
                profile: null,
                role: null,
                isAuthenticated: true,
                isLoading: false,
              });
            }
          } else {
            // No session - user needs to log in
            set({ isLoading: false, isAuthenticated: false });
          }
        } catch (error) {
          console.error("Auth initialization error:", error);
          set({ isLoading: false, isAuthenticated: false });
        }
      },
    }),
    {
      name: "nexus-auth-storage",
      partialize: (state) => ({
        // Only persist minimal data for session recovery
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// Set up auth state listener
supabase.auth.onAuthStateChange(async (event, session) => {
  const { setUser, setSession, setProfile, setLoading } =
    useAuthStore.getState();

  if (event === "SIGNED_IN" && session?.user) {
    try {
      const profile = await getUserProfile(session.user.id);
      setUser(session.user);
      setSession(session);
      setProfile(profile);
    } catch (error) {
      console.error("Error fetching profile on auth change:", error);
    }
  } else if (event === "SIGNED_OUT") {
    setUser(null);
    setSession(null);
    setProfile(null);
  }

  setLoading(false);
});
