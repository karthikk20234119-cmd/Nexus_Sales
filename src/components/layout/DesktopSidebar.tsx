import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Warehouse,
  BarChart3,
  Settings,
  TrendingUp,
  UserCog,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const navItems = [
  {
    path: "/",
    label: "Dashboard",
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
    path: "/orders/new",
    label: "New Order",
    icon: TrendingUp,
    roles: ["admin", "sales_rep"],
    highlight: true,
  },
  {
    path: "/customers",
    label: "Customers",
    icon: Users,
    roles: ["admin", "sales_rep"],
  },
  { path: "/inventory", label: "Inventory", icon: Warehouse, roles: ["admin"] },
  { path: "/reports", label: "Reports", icon: BarChart3, roles: ["admin"] },
  { path: "/users", label: "Users", icon: UserCog, roles: ["admin"] },
  {
    path: "/settings",
    label: "Settings",
    icon: Settings,
    roles: ["admin", "sales_rep"],
  },
];

export function DesktopSidebar() {
  const location = useLocation();
  const { role } = useAuthStore();

  const visibleItems = navItems.filter(
    (item) => role && item.roles.includes(role),
  );

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex-col z-50 shadow-sm">
      <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900 dark:text-white">
              Nexus Sales
            </h1>
            <p className="text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-widest">
              Enterprise
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3 scrollbar-thin">
        <ul className="space-y-1">
          {visibleItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all group relative",
                    isActive
                      ? "bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 font-medium"
                      : "text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800/60",
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r-full" />
                  )}
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm flex-1">{item.label}</span>
                  {item.highlight && (
                    <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-md">
                      New
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-4 h-4 opacity-60" />}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-slate-800">
        <div className="px-4 py-3 rounded-lg bg-gray-50 dark:bg-slate-800/50">
          <div className="text-xs font-medium text-gray-400 dark:text-slate-500 uppercase">
            System
          </div>
          <div className="text-sm text-gray-700 dark:text-slate-300">
            v4.0 Production
          </div>
        </div>
      </div>
    </aside>
  );
}
