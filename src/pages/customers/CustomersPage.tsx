import { useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Users, Phone, CreditCard } from "lucide-react";
import { AdminOnly } from "@/components/auth/RoleGuard";

const mockCustomers = [
  {
    id: "1",
    name: "ABC Corporation",
    code: "ABC-001",
    phone: "9876543210",
    credit_limit: 100000,
    outstanding: 25000,
    status: "active",
  },
  {
    id: "2",
    name: "XYZ Limited",
    code: "XYZ-002",
    phone: "9876543211",
    credit_limit: 50000,
    outstanding: 48000,
    status: "active",
  },
  {
    id: "3",
    name: "Tech Solutions",
    code: "TSP-003",
    phone: "9876543212",
    credit_limit: 200000,
    outstanding: 0,
    status: "active",
  },
  {
    id: "4",
    name: "Global Inc",
    code: "GLB-004",
    phone: "9876543213",
    credit_limit: 75000,
    outstanding: 75000,
    status: "credit_hold",
  },
];

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { role } = useAuthStore();

  const filtered = mockCustomers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (
    status: string,
    outstanding: number,
    limit: number,
  ) => {
    if (status === "credit_hold")
      return (
        <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
          Credit Hold
        </Badge>
      );
    if (outstanding >= limit * 0.9)
      return (
        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
          Near Limit
        </Badge>
      );
    return (
      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
        Active
      </Badge>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Customers</h1>
          <p className="text-slate-400 mt-1">Manage your customer accounts</p>
        </div>
        <AdminOnly>
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600">
            <Plus className="w-4 h-4 mr-2" />
            Add Customer
          </Button>
        </AdminOnly>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-slate-800/60 border-slate-700 text-white"
          />
        </div>
        <div className="flex gap-2">
          {["all", "active", "credit_hold"].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(status)}
              className="border-slate-700 capitalize"
            >
              {status === "all" ? "All" : status.replace("_", " ")}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((customer) => (
          <Card
            key={customer.id}
            className="bg-slate-900/60 border-slate-800 hover:border-blue-500/30 transition-all cursor-pointer"
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                  <Users className="w-6 h-6 text-indigo-400" />
                </div>
                {getStatusBadge(
                  customer.status,
                  customer.outstanding,
                  customer.credit_limit,
                )}
              </div>
              <h3 className="font-semibold text-white">{customer.name}</h3>
              <p className="text-sm text-slate-400">{customer.code}</p>
              <div className="flex items-center gap-2 text-sm text-slate-400 mt-2">
                <Phone className="w-3 h-3" />
                {customer.phone}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 flex items-center gap-1">
                    <CreditCard className="w-3 h-3" />
                    Credit
                  </span>
                  <span className="text-white">
                    ₹{customer.credit_limit.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-slate-400">Outstanding</span>
                  <span
                    className={
                      customer.outstanding >= customer.credit_limit * 0.9
                        ? "text-yellow-400"
                        : "text-white"
                    }
                  >
                    ₹{customer.outstanding.toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400">
            No customers found
          </h3>
        </div>
      )}
    </div>
  );
}
