import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  MapPin,
  User,
  ShoppingBag,
  Wallet,
  Edit,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  FileText,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import type { Customer } from "@/types/database";

interface Order {
  id: string;
  order_number: string;
  grand_total: number;
  status: string;
  created_at: string;
}

interface Payment {
  id: string;
  amount: number;
  type: string;
  created_at: string;
  notes?: string;
}

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuthStore();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("info");

  useEffect(() => {
    if (id) {
      fetchCustomerData();
    }
  }, [id]);

  const fetchCustomerData = async () => {
    setIsLoading(true);
    try {
      // Fetch customer
      const { data: customerData, error: customerError } = await supabase
        .from("customers")
        .select("*")
        .eq("id", id)
        .single();

      if (customerError) throw customerError;
      setCustomer(customerData);

      // Fetch orders
      const { data: ordersData } = await supabase
        .from("orders")
        .select("id, order_number, grand_total, status, created_at")
        .eq("customer_id", id)
        .order("created_at", { ascending: false })
        .limit(20);
      setOrders(ordersData || []);

      // Fetch payments
      const { data: paymentsData } = await supabase
        .from("payments")
        .select("id, amount, type, created_at, notes")
        .eq("customer_id", id)
        .order("created_at", { ascending: false })
        .limit(20);
      setPayments(paymentsData || []);
    } catch (err) {
      console.error("Failed to fetch customer:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: "bg-green-500/20 text-green-400",
      pending: "bg-yellow-500/20 text-yellow-400",
      suspended: "bg-red-500/20 text-red-400",
    };
    return <Badge className={styles[status] || styles.pending}>{status}</Badge>;
  };

  const getOrderStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      submitted: "bg-blue-500/20 text-blue-400",
      approved: "bg-green-500/20 text-green-400",
      rejected: "bg-red-500/20 text-red-400",
      delivered: "bg-purple-500/20 text-purple-400",
    };
    return (
      <Badge className={styles[status] || "bg-slate-500/20"}>{status}</Badge>
    );
  };

  // Calculate balance
  const totalOrders = orders.reduce((sum, o) => sum + o.grand_total, 0);
  const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);
  const balance = totalOrders - totalPayments;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">Customer not found</p>
        <Button onClick={() => navigate("/customers")} className="mt-4">
          Back to Customers
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/customers")}
            className="text-slate-400"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">{customer.name}</h1>
            <p className="text-slate-400">{customer.code}</p>
          </div>
          {getStatusBadge(customer.status)}
        </div>
        {(role === "admin" || role === "manager") && (
          <Button
            variant="outline"
            className="border-slate-700"
            onClick={() => navigate(`/customers/${id}/edit`)}
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Customer
          </Button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Total Orders</p>
                <p className="text-xl font-bold text-white">{orders.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Total Paid</p>
                <p className="text-xl font-bold text-white">
                  ₹{totalPayments.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${balance > 0 ? "bg-red-500/20" : "bg-green-500/20"}`}
              >
                <FileText
                  className={`w-5 h-5 ${balance > 0 ? "text-red-400" : "text-green-400"}`}
                />
              </div>
              <div>
                <p className="text-sm text-slate-400">Balance Due</p>
                <p
                  className={`text-xl font-bold ${balance > 0 ? "text-red-400" : "text-green-400"}`}
                >
                  ₹{Math.abs(balance).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-slate-800 border-slate-700">
          <TabsTrigger
            value="info"
            className="data-[state=active]:bg-slate-700"
          >
            <User className="w-4 h-4 mr-2" />
            Info
          </TabsTrigger>
          <TabsTrigger
            value="orders"
            className="data-[state=active]:bg-slate-700"
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            Orders
          </TabsTrigger>
          <TabsTrigger
            value="balance"
            className="data-[state=active]:bg-slate-700"
          >
            <Wallet className="w-4 h-4 mr-2" />
            Balance
          </TabsTrigger>
        </TabsList>

        {/* Info Tab */}
        <TabsContent value="info" className="mt-6">
          <Card className="bg-slate-900/60 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg text-white">
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
                  <Building2 className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Business Name</p>
                    <p className="text-white">{customer.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
                  <Phone className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="text-white">{customer.phone || "—"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="text-white">{customer.email || "—"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
                  <MapPin className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Address</p>
                    <p className="text-white">{customer.address || "—"}</p>
                  </div>
                </div>
              </div>

              {customer.lat && customer.lng && (
                <div className="p-4 rounded-lg bg-slate-800/50">
                  <p className="text-xs text-slate-500 mb-2">GPS Location</p>
                  <p className="text-white font-mono text-sm">
                    {customer.lat.toFixed(6)}, {customer.lng.toFixed(6)}
                  </p>
                </div>
              )}

              {customer.gst_number && (
                <div className="p-4 rounded-lg bg-slate-800/50">
                  <p className="text-xs text-slate-500 mb-1">GSTIN</p>
                  <p className="text-white font-mono">{customer.gst_number}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="mt-6">
          <Card className="bg-slate-900/60 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg text-white">
                Order History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className="text-center text-slate-400 py-8">No orders yet</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 hover:bg-slate-800 cursor-pointer transition-colors"
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {order.order_number}
                        </p>
                        <p className="text-sm text-slate-400">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-white">
                          ₹{order.grand_total.toLocaleString()}
                        </p>
                        {getOrderStatusBadge(order.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Balance Tab */}
        <TabsContent value="balance" className="mt-6">
          <Card className="bg-slate-900/60 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg text-white">
                Payment History
              </CardTitle>
              {(role === "admin" || role === "manager") && (
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  Record Payment
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-lg bg-slate-800/50 mb-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-slate-500">Total Orders</p>
                    <p className="text-lg font-bold text-white">
                      ₹{totalOrders.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Total Paid</p>
                    <p className="text-lg font-bold text-green-400">
                      ₹{totalPayments.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Balance</p>
                    <p
                      className={`text-lg font-bold ${balance > 0 ? "text-red-400" : "text-green-400"}`}
                    >
                      ₹{Math.abs(balance).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {payments.length === 0 ? (
                <p className="text-center text-slate-400 py-8">
                  No payments recorded
                </p>
              ) : (
                <div className="space-y-3">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white capitalize">
                            {payment.type}
                          </p>
                          <p className="text-sm text-slate-400">
                            {new Date(payment.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <p className="font-bold text-green-400">
                        +₹{payment.amount.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
