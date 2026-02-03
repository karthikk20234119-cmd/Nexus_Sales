import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BarChart3,
  TrendingUp,
  Users,
  Package,
  Calendar,
  Download,
  Clock,
  AlertTriangle,
  CreditCard,
  Loader2,
  Target,
  ChevronRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { AdminOnly, SalesRepOnly } from "@/components/auth/RoleGuard";
import { toast } from "sonner";

interface SalesStats {
  totalSales: number;
  totalOrders: number;
  totalCustomers: number;
  pendingOrders: number;
  lowStockProducts: number;
  outstandingPayments: number;
}

interface SalesByRep {
  id: string;
  name: string;
  orders: number;
  revenue: number;
}

interface SalesByProduct {
  id: string;
  name: string;
  quantity: number;
  revenue: number;
}

interface SalesByCustomer {
  id: string;
  name: string;
  orders: number;
  revenue: number;
}

interface LowStockProduct {
  id: string;
  name: string;
  sku: string;
  stock_qty: number;
  low_stock_threshold: number;
}

interface PendingOrder {
  id: string;
  customer_name: string;
  total: number;
  created_at: string;
}

export default function ReportsPage() {
  const { role } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [dateFrom, setDateFrom] = useState(
    new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0],
  );
  const [dateTo, setDateTo] = useState(new Date().toISOString().split("T")[0]);

  const [stats, setStats] = useState<SalesStats>({
    totalSales: 0,
    totalOrders: 0,
    totalCustomers: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
    outstandingPayments: 0,
  });

  const [salesByRep, setSalesByRep] = useState<SalesByRep[]>([]);
  const [salesByProduct, setSalesByProduct] = useState<SalesByProduct[]>([]);
  const [salesByCustomer, setSalesByCustomer] = useState<SalesByCustomer[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>(
    [],
  );
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);

  useEffect(() => {
    fetchReportData();
  }, [dateFrom, dateTo]);

  const fetchReportData = async () => {
    setIsLoading(true);
    try {
      // Fetch orders in date range
      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select(
          `
          id, 
          total_amount, 
          status, 
          created_at,
          customers (id, business_name),
          profiles:created_by (id, full_name)
        `,
        )
        .gte("created_at", dateFrom)
        .lte("created_at", dateTo + "T23:59:59");

      if (ordersError) throw ordersError;

      // Calculate stats
      const completedOrders =
        orders?.filter(
          (o) => o.status === "completed" || o.status === "approved",
        ) || [];
      const totalSales = completedOrders.reduce(
        (sum, o) => sum + (o.total_amount || 0),
        0,
      );

      // Pending orders count
      const { count: pendingCount } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "submitted");

      // Total customers
      const { count: customersCount } = await supabase
        .from("customers")
        .select("*", { count: "exact", head: true })
        .eq("status", "active");

      // Low stock products
      const { data: lowStock } = await supabase
        .from("products")
        .select("id, name, sku, stock_qty, low_stock_threshold")
        .eq("is_active", true)
        .filter("stock_qty", "lte", "low_stock_threshold");

      // Pending orders detail
      const { data: pendingOrdersData } = await supabase
        .from("orders")
        .select("id, total_amount, created_at, customers (business_name)")
        .eq("status", "submitted")
        .order("created_at", { ascending: false })
        .limit(10);

      // Calculate sales by rep
      const repMap = new Map<string, SalesByRep>();
      completedOrders.forEach((o) => {
        const rep = (o as any).profiles;
        if (rep) {
          const existing = repMap.get(rep.id) || {
            id: rep.id,
            name: rep.full_name,
            orders: 0,
            revenue: 0,
          };
          existing.orders++;
          existing.revenue += o.total_amount || 0;
          repMap.set(rep.id, existing);
        }
      });
      setSalesByRep(
        Array.from(repMap.values()).sort((a, b) => b.revenue - a.revenue),
      );

      // Calculate sales by customer
      const custMap = new Map<string, SalesByCustomer>();
      completedOrders.forEach((o) => {
        const cust = (o as any).customers;
        if (cust) {
          const existing = custMap.get(cust.id) || {
            id: cust.id,
            name: cust.business_name,
            orders: 0,
            revenue: 0,
          };
          existing.orders++;
          existing.revenue += o.total_amount || 0;
          custMap.set(cust.id, existing);
        }
      });
      setSalesByCustomer(
        Array.from(custMap.values())
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 10),
      );

      // Get order items for product stats
      const orderIds = completedOrders.map((o) => o.id);
      if (orderIds.length > 0) {
        const { data: orderItems } = await supabase
          .from("order_items")
          .select("product_id, quantity, line_total, products (name)")
          .in("order_id", orderIds);

        const prodMap = new Map<string, SalesByProduct>();
        orderItems?.forEach((item) => {
          const existing = prodMap.get(item.product_id) || {
            id: item.product_id,
            name: (item as any).products?.name || "Unknown",
            quantity: 0,
            revenue: 0,
          };
          existing.quantity += item.quantity || 0;
          existing.revenue += item.line_total || 0;
          prodMap.set(item.product_id, existing);
        });
        setSalesByProduct(
          Array.from(prodMap.values())
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10),
        );
      }

      setStats({
        totalSales,
        totalOrders: completedOrders.length,
        totalCustomers: customersCount || 0,
        pendingOrders: pendingCount || 0,
        lowStockProducts: lowStock?.length || 0,
        outstandingPayments: 0, // Would need payments table
      });

      setLowStockProducts(lowStock || []);
      setPendingOrders(
        pendingOrdersData?.map((o) => ({
          id: o.id,
          customer_name: (o as any).customers?.business_name || "Unknown",
          total: o.total_amount,
          created_at: o.created_at,
        })) || [],
      );
    } catch (err) {
      console.error("Failed to fetch report data:", err);
      toast.error("Failed to load reports");
    } finally {
      setIsLoading(false);
    }
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      toast.error("No data to export");
      return;
    }

    const headers = Object.keys(data[0]).join(",");
    const rows = data
      .map((row) =>
        Object.values(row)
          .map((val) => `"${val}"`)
          .join(","),
      )
      .join("\n");

    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Export successful!");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Reports
          </h1>
          <p className="text-gray-500 dark:text-slate-400 mt-1">
            Analytics and business insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AdminOnly>
            <Button
              variant="outline"
              className="border-gray-200 dark:border-slate-700"
              onClick={() => exportToCSV(salesByProduct, "sales_by_product")}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </AdminOnly>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label className="text-gray-700 dark:text-slate-300">From</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-40 bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700 dark:text-slate-300">To</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-40 bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700"
              />
            </div>
            <Button
              onClick={fetchReportData}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Apply Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  Total Sales
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  ₹{stats.totalSales.toLocaleString()}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-500/15 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  Orders
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalOrders}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/15 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  Customers
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalCustomers}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-500/15 flex items-center justify-center">
                <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <AdminOnly>
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    Pending Orders
                  </p>
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    {stats.pendingOrders}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-500/15 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </AdminOnly>
        <SalesRepOnly>
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    My Target
                  </p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    65%
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/15 flex items-center justify-center">
                  <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </SalesRepOnly>
      </div>

      {/* Tabs for different reports */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="bg-gray-100 dark:bg-slate-800 p-1">
          <TabsTrigger
            value="overview"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900"
          >
            Overview
          </TabsTrigger>
          <AdminOnly>
            <TabsTrigger
              value="by-rep"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900"
            >
              By Rep
            </TabsTrigger>
          </AdminOnly>
          <TabsTrigger
            value="by-product"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900"
          >
            By Product
          </TabsTrigger>
          <AdminOnly>
            <TabsTrigger
              value="by-customer"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900"
            >
              By Customer
            </TabsTrigger>
          </AdminOnly>
          <AdminOnly>
            <TabsTrigger
              value="alerts"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900"
            >
              Alerts
            </TabsTrigger>
          </AdminOnly>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pending Approvals */}
            <AdminOnly>
              <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-gray-900 dark:text-white flex items-center gap-2">
                      <Clock className="w-5 h-5 text-yellow-500" />
                      Pending Approvals
                    </CardTitle>
                    {pendingOrders.length > 0 && (
                      <Badge className="bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400">
                        {pendingOrders.length}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {pendingOrders.length === 0 ? (
                    <p className="text-gray-500 dark:text-slate-400 text-sm py-4">
                      No pending orders
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {pendingOrders.slice(0, 5).map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-800/50"
                        >
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {order.customer_name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-slate-400">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            ₹{order.total.toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </AdminOnly>

            {/* Low Stock Alert */}
            <AdminOnly>
              <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-gray-900 dark:text-white flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-orange-500" />
                      Low Stock Items
                    </CardTitle>
                    {lowStockProducts.length > 0 && (
                      <Badge className="bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400">
                        {lowStockProducts.length}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-gray-500 dark:text-slate-400 text-sm py-4">
                      All products are well stocked
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {lowStockProducts.slice(0, 5).map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-800/50"
                        >
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-slate-400">
                              {product.sku}
                            </p>
                          </div>
                          <Badge className="bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400">
                            {product.stock_qty} left
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </AdminOnly>
          </div>
        </TabsContent>

        {/* Sales by Rep */}
        <TabsContent value="by-rep">
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-gray-900 dark:text-white">
                Sales by Representative
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportToCSV(salesByRep, "sales_by_rep")}
                className="border-gray-200 dark:border-slate-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              {salesByRep.length === 0 ? (
                <p className="text-gray-500 dark:text-slate-400 text-center py-8">
                  No sales data for this period
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-slate-800">
                        <th className="text-left p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Rep Name
                        </th>
                        <th className="text-right p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Orders
                        </th>
                        <th className="text-right p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesByRep.map((rep, i) => (
                        <tr
                          key={rep.id}
                          className="border-b border-gray-50 dark:border-slate-800/50"
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 font-medium text-sm">
                                {i + 1}
                              </div>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {rep.name}
                              </span>
                            </div>
                          </td>
                          <td className="p-3 text-right text-gray-700 dark:text-slate-300">
                            {rep.orders}
                          </td>
                          <td className="p-3 text-right font-semibold text-gray-900 dark:text-white">
                            ₹{rep.revenue.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sales by Product */}
        <TabsContent value="by-product">
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-gray-900 dark:text-white">
                Top Selling Products
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportToCSV(salesByProduct, "sales_by_product")}
                className="border-gray-200 dark:border-slate-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              {salesByProduct.length === 0 ? (
                <p className="text-gray-500 dark:text-slate-400 text-center py-8">
                  No product sales data for this period
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-slate-800">
                        <th className="text-left p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Product
                        </th>
                        <th className="text-right p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Qty Sold
                        </th>
                        <th className="text-right p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesByProduct.map((product, i) => (
                        <tr
                          key={product.id}
                          className="border-b border-gray-50 dark:border-slate-800/50"
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center">
                                <Package className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                              </div>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {product.name}
                              </span>
                            </div>
                          </td>
                          <td className="p-3 text-right text-gray-700 dark:text-slate-300">
                            {product.quantity}
                          </td>
                          <td className="p-3 text-right font-semibold text-gray-900 dark:text-white">
                            ₹{product.revenue.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sales by Customer */}
        <TabsContent value="by-customer">
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-gray-900 dark:text-white">
                Top Customers
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  exportToCSV(salesByCustomer, "sales_by_customer")
                }
                className="border-gray-200 dark:border-slate-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              {salesByCustomer.length === 0 ? (
                <p className="text-gray-500 dark:text-slate-400 text-center py-8">
                  No customer sales data for this period
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-slate-800">
                        <th className="text-left p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Customer
                        </th>
                        <th className="text-right p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Orders
                        </th>
                        <th className="text-right p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesByCustomer.map((customer) => (
                        <tr
                          key={customer.id}
                          className="border-b border-gray-50 dark:border-slate-800/50"
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-500/20 flex items-center justify-center">
                                <Users className="w-4 h-4 text-green-600 dark:text-green-400" />
                              </div>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {customer.name}
                              </span>
                            </div>
                          </td>
                          <td className="p-3 text-right text-gray-700 dark:text-slate-300">
                            {customer.orders}
                          </td>
                          <td className="p-3 text-right font-semibold text-gray-900 dark:text-white">
                            ₹{customer.revenue.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          <div className="grid grid-cols-1 gap-6">
            {/* Full Low Stock Report */}
            <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  Low Stock Report
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    exportToCSV(
                      lowStockProducts.map((p) => ({
                        Name: p.name,
                        SKU: p.sku,
                        Current_Stock: p.stock_qty,
                        Threshold: p.low_stock_threshold,
                      })),
                      "low_stock_report",
                    )
                  }
                  className="border-gray-200 dark:border-slate-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </CardHeader>
              <CardContent>
                {lowStockProducts.length === 0 ? (
                  <p className="text-gray-500 dark:text-slate-400 text-center py-8">
                    All products are well stocked
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-100 dark:border-slate-800">
                          <th className="text-left p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                            Product
                          </th>
                          <th className="text-left p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                            SKU
                          </th>
                          <th className="text-right p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                            Current Stock
                          </th>
                          <th className="text-right p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                            Min. Level
                          </th>
                          <th className="text-center p-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {lowStockProducts.map((product) => (
                          <tr
                            key={product.id}
                            className="border-b border-gray-50 dark:border-slate-800/50"
                          >
                            <td className="p-3 font-medium text-gray-900 dark:text-white">
                              {product.name}
                            </td>
                            <td className="p-3 text-gray-500 dark:text-slate-400">
                              {product.sku}
                            </td>
                            <td className="p-3 text-right font-semibold text-red-600 dark:text-red-400">
                              {product.stock_qty}
                            </td>
                            <td className="p-3 text-right text-gray-700 dark:text-slate-300">
                              {product.low_stock_threshold}
                            </td>
                            <td className="p-3 text-center">
                              <Badge
                                className={
                                  product.stock_qty === 0
                                    ? "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400"
                                    : "bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400"
                                }
                              >
                                {product.stock_qty === 0
                                  ? "Out of Stock"
                                  : "Low Stock"}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
