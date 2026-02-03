import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/auth-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  ShoppingCart,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
} from "lucide-react";

const mockOrders = [
  {
    id: "1",
    order_number: "ORD-2024-001",
    customer_name: "ABC Corp",
    status: "approved",
    total: 15999.0,
    created_at: "2024-01-15",
  },
  {
    id: "2",
    order_number: "ORD-2024-002",
    customer_name: "XYZ Ltd",
    status: "submitted",
    total: 8500.0,
    created_at: "2024-01-15",
  },
  {
    id: "3",
    order_number: "ORD-2024-003",
    customer_name: "Tech Solutions",
    status: "delivered",
    total: 25000.0,
    created_at: "2024-01-14",
  },
  {
    id: "4",
    order_number: "ORD-2024-004",
    customer_name: "Global Inc",
    status: "cancelled",
    total: 3200.0,
    created_at: "2024-01-14",
  },
];

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const navigate = useNavigate();
  const { role } = useAuthStore();

  const filteredOrders = mockOrders.filter((o) => {
    const matchesSearch =
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "submitted":
        return (
          <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case "delivered":
        return (
          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
            <Truck className="w-3 h-3 mr-1" />
            Delivered
          </Badge>
        );
      case "cancelled":
        return (
          <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
            <XCircle className="w-3 h-3 mr-1" />
            Cancelled
          </Badge>
        );
      default:
        return (
          <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30">
            {status}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Orders</h1>
          <p className="text-slate-400 mt-1">Manage and track sales orders</p>
        </div>
        <Button
          onClick={() => navigate("/orders/new")}
          className="bg-gradient-to-r from-blue-600 to-indigo-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Order
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-slate-800/60 border-slate-700 text-white"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {["all", "submitted", "approved", "delivered", "cancelled"].map(
            (status) => (
              <Button
                key={status}
                variant={statusFilter === status ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(status)}
                className="border-slate-700 capitalize whitespace-nowrap"
              >
                {status === "all" ? "All" : status}
              </Button>
            ),
          )}
        </div>
      </div>

      <div className="space-y-3">
        {filteredOrders.map((order) => (
          <Card
            key={order.id}
            className="bg-slate-900/60 border-slate-800 hover:border-blue-500/30 transition-all cursor-pointer"
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-500/15 flex items-center justify-center">
                    <ShoppingCart className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">
                      {order.order_number}
                    </h3>
                    <p className="text-sm text-slate-400">
                      {order.customer_name}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-white">
                    ₹{order.total.toLocaleString()}
                  </div>
                  <div className="mt-1">{getStatusBadge(order.status)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <ShoppingCart className="w-12 h-12 mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400">
            No orders found
          </h3>
        </div>
      )}
    </div>
  );
}
