import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/auth-store";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  ShoppingCart,
  Users,
  Package,
  ArrowUpRight,
  Plus,
  Clock,
  AlertTriangle,
  ChevronRight,
  Zap,
} from "lucide-react";
import { AdminOnly, SalesRepOnly } from "@/components/auth/RoleGuard";

interface DashboardStats {
  todayOrders: number;
  todayRevenue: number;
  totalCustomers: number;
  lowStockProducts: number;
  pendingOrders: number;
}

export default function DashboardPage() {
  const { profile, role } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    todayOrders: 0,
    todayRevenue: 0,
    totalCustomers: 0,
    lowStockProducts: 0,
    pendingOrders: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];

        const { count: ordersCount } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .gte("created_at", today);
        const { count: pendingCount } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("status", "submitted");
        const { count: customersCount } = await supabase
          .from("customers")
          .select("*", { count: "exact", head: true });
        const { count: lowStockCount } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .lt("stock_qty", 10);

        setStats({
          todayOrders: ordersCount || 0,
          todayRevenue: 0,
          totalCustomers: customersCount || 0,
          lowStockProducts: lowStockCount || 0,
          pendingOrders: pendingCount || 0,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };
    fetchStats();
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            {greeting()}, {profile?.full_name?.split(" ")[0]}
          </h1>
          <p className="text-gray-500 dark:text-slate-400 mt-1">
            Here's an overview of your sales activity today
          </p>
        </div>
        <Button
          onClick={() => navigate("/orders/new")}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 h-11 px-5 text-white shadow-lg shadow-blue-500/25"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Order
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500/30 transition-all group shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-slate-400">
              Today's Orders
            </CardTitle>
            <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-500/15 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.todayOrders}
            </div>
            <div className="flex items-center text-xs text-green-600 dark:text-green-400 mt-2">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +12% from yesterday
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 hover:border-green-300 dark:hover:border-green-500/30 transition-all group shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-slate-400">
              Revenue Today
            </CardTitle>
            <div className="w-9 h-9 rounded-lg bg-green-100 dark:bg-green-500/15 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              ₹{stats.todayRevenue.toLocaleString()}
            </div>
            <div className="flex items-center text-xs text-green-600 dark:text-green-400 mt-2">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +8% from yesterday
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/30 transition-all group shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-slate-400">
              Customers
            </CardTitle>
            <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-500/15 flex items-center justify-center">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.totalCustomers}
            </div>
            <div className="text-xs text-gray-500 dark:text-slate-500 mt-2">
              Total active customers
            </div>
          </CardContent>
        </Card>

        <AdminOnly>
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-500/30 transition-all group shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-gray-500 dark:text-slate-400">
                Low Stock
              </CardTitle>
              <div className="w-9 h-9 rounded-lg bg-orange-100 dark:bg-orange-500/15 flex items-center justify-center">
                <Package className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {stats.lowStockProducts}
              </div>
              <div className="flex items-center text-xs text-orange-600 dark:text-orange-400 mt-2">
                <AlertTriangle className="w-3 h-3 mr-1" />
                Needs attention
              </div>
            </CardContent>
          </Card>
        </AdminOnly>

        <SalesRepOnly>
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500/30 transition-all group shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-gray-500 dark:text-slate-400">
                Monthly Target
              </CardTitle>
              <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-500/15 flex items-center justify-center">
                <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900 dark:text-white">
                65%
              </div>
              <div className="w-full bg-gray-200 dark:bg-slate-800 rounded-full h-1.5 mt-3">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-1.5 rounded-full w-[65%]" />
              </div>
            </CardContent>
          </Card>
        </SalesRepOnly>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminOnly>
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
                  Pending Approvals
                </CardTitle>
                {stats.pendingOrders > 0 && (
                  <Badge className="bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/30">
                    {stats.pendingOrders}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {stats.pendingOrders > 0 ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    You have {stats.pendingOrders} orders waiting for approval.
                  </p>
                  <Button
                    variant="outline"
                    className="border-yellow-300 dark:border-yellow-500/40 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-500/10"
                    onClick={() => navigate("/orders?status=submitted")}
                  >
                    Review Orders
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-slate-400 py-4">
                  All caught up! No pending approvals.
                </p>
              )}
            </CardContent>
          </Card>
        </AdminOnly>

        <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
                onClick={() => navigate("/orders/new")}
              >
                <ShoppingCart className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="text-sm text-gray-700 dark:text-slate-300">
                  New Order
                </span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
                onClick={() => navigate("/products")}
              >
                <Package className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm text-gray-700 dark:text-slate-300">
                  Products
                </span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
                onClick={() => navigate("/customers")}
              >
                <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="text-sm text-gray-700 dark:text-slate-300">
                  Customers
                </span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex-col gap-2 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
                onClick={() => navigate("/orders")}
              >
                <TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <span className="text-sm text-gray-700 dark:text-slate-300">
                  My Orders
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
