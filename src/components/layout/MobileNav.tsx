import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const navItems = [
  {
    path: "/",
    label: "Home",
    icon: LayoutDashboard,
    roles: ["admin", "sales_rep"],
  },
  {
    path: "/products",
    label: "Products",
    icon: Package,
    roles: ["admin", "sales_rep"],
  },
  {
    path: "/orders",
    label: "Orders",
    icon: ShoppingCart,
    roles: ["admin", "sales_rep"],
  },
  {
    path: "/customers",
    label: "Customers",
    icon: Users,
    roles: ["admin", "sales_rep"],
  },
  {
    path: "/settings",
    label: "Settings",
    icon: Settings,
    roles: ["admin", "sales_rep"],
  },
];

export function MobileNav() {
  const location = useLocation();
  const { role } = useAuthStore();

  const visibleItems = navItems
    .filter((item) => role && item.roles.includes(role))
    .slice(0, 5);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900/95 backdrop-blur-xl border-t border-gray-200 dark:border-slate-800 lg:hidden z-50 safe-area-pb shadow-lg">
      <div className="flex items-center justify-around h-16 px-2">
        {visibleItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full min-w-[48px] min-h-[48px] rounded-xl transition-all",
                isActive
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-400 dark:text-slate-500",
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-xl",
                  isActive && "bg-blue-100 dark:bg-blue-500/15",
                )}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium mt-0.5">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
